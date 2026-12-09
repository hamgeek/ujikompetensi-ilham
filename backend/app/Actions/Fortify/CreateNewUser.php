<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'username' => ['sometimes', 'string', 'max:50', 'unique:users,username'],
            'password' => $this->passwordRules(),
        ])->validate();

        $username = isset($input['username']) && trim($input['username']) !== ''
            ? trim($input['username'])
            : Str::slug(Str::before($input['email'], '@'), '.').'.'.strtolower(Str::random(4));

        return User::create([
            'name' => $input['name'],
            'username' => $username,
            'email' => $input['email'],
            'password' => $input['password'],
        ]);
    }
}
