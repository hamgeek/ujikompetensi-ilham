<?php

use App\Exceptions\ApiException;
use App\Http\Middleware\EnsureUserHasRole;
use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Spatie\QueryBuilder\Exceptions\InvalidQuery;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'active' => EnsureUserIsActive::class,
            'role' => EnsureUserHasRole::class,
        ]);

        $middleware->statefulApi();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->dontReportDuplicates();

        $exceptions->shouldRenderJsonWhen(function (Request $request) {
            return $request->is('api/*') || $request->expectsJson();
        });

        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            if ($e instanceof ApiException) {
                $payload = [
                    'success' => false,
                    'message' => $e->getMessage(),
                ];
                if ($e->errors !== null) {
                    $payload['errors'] = $e->errors;
                }

                return response()->json($payload, $e->statusCode);
            }

            if ($e instanceof InvalidQuery) {
                return response()->json([
                    'success' => false,
                    'message' => 'Parameter query filter atau pengurutan tidak valid.',
                ], 400);
            }

            if ($e instanceof ValidationException) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validasi input gagal',
                    'errors' => $e->errors(),
                ], 422);
            }

            if ($e instanceof AuthenticationException) {
                $msg = $e->getMessage();
                if ($msg === '' || $msg === 'Unauthenticated.') {
                    $msg = 'Sesi tidak valid atau token tidak ditemukan. Silakan login kembali.';
                }

                return response()->json(['success' => false, 'message' => $msg], 401);
            }

            if ($e instanceof AuthorizationException || $e instanceof AccessDeniedHttpException) {
                $msg = $e->getMessage();
                if ($msg === '' || $msg === 'This action is unauthorized.') {
                    $msg = 'Anda tidak memiliki hak akses untuk melakukan tindakan ini.';
                }

                return response()->json(['success' => false, 'message' => $msg], 403);
            }

            if ($e instanceof ModelNotFoundException) {
                return response()->json(['success' => false, 'message' => 'Data yang diminta tidak ditemukan.'], 404);
            }

            if ($e instanceof NotFoundHttpException) {
                $msg = $e->getPrevious() instanceof ModelNotFoundException
                    ? 'Data yang diminta tidak ditemukan.'
                    : 'Endpoint yang diminta tidak ditemukan.';

                return response()->json(['success' => false, 'message' => $msg], 404);
            }

            if ($e instanceof MethodNotAllowedHttpException) {
                return response()->json(['success' => false, 'message' => 'Metode HTTP tidak diizinkan untuk endpoint ini.'], 405);
            }

            if ($e instanceof ThrottleRequestsException) {
                return response()->json(['success' => false, 'message' => 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.'], 429);
            }

            if ($e instanceof QueryException) {
                $sqlState = $e->errorInfo[0] ?? null;
                $driverCode = (int) ($e->errorInfo[1] ?? 0);

                if ($sqlState === '23000') {
                    if ($driverCode === 1451) {
                        return response()->json(['success' => false, 'message' => 'Data tidak dapat dihapus karena masih digunakan oleh data lain.'], 409);
                    }
                    if ($driverCode === 1062) {
                        return response()->json(['success' => false, 'message' => 'Data sudah terdaftar dan tidak boleh duplikat.'], 409);
                    }

                    return response()->json(['success' => false, 'message' => 'Operasi ditolak karena konflik integritas data.'], 409);
                }

                return response()->json(['success' => false, 'message' => 'Terjadi kesalahan internal pada server. Silakan coba beberapa saat lagi.'], 500);
            }

            if ($e instanceof HttpExceptionInterface) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage() ?: 'Permintaan tidak dapat diproses.',
                ], $e->getStatusCode());
            }

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan internal pada server. Silakan coba beberapa saat lagi.',
            ], 500);
        });
    })->create();
