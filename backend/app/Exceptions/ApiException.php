<?php

namespace App\Exceptions;

use RuntimeException;

class ApiException extends RuntimeException
{
    public int $statusCode;

    public ?array $errors;

    public function __construct(string $message, int $statusCode = 400, ?array $errors = null)
    {
        parent::__construct($message);
        $this->statusCode = $statusCode;
        $this->errors = $errors;
    }
}
