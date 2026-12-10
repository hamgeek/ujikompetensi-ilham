<?php

test('halaman utama mengarahkan guest ke halaman login', function () {
    $response = $this->get('/');

    $response->assertRedirect(route('login'));
});
