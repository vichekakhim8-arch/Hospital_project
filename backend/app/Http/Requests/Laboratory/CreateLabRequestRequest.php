<?php

namespace App\Http\Requests\Laboratory;

use Illuminate\Foundation\Http\FormRequest;

class CreateLabRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['required', 'integer', 'exists:doctors,id'],
            'lab_test_id' => ['required', 'integer', 'exists:lab_tests,id'],
            'priority' => ['sometimes', 'string', 'in:routine,urgent,stat'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'requested_date' => ['sometimes', 'date'],
        ];
    }

    public function messages(): array
    {
        return [
            'patient_id.required' => 'Please select a patient.',
            'patient_id.exists' => 'The selected patient does not exist.',
            'doctor_id.required' => 'Please select a doctor.',
            'doctor_id.exists' => 'The selected doctor does not exist.',
            'lab_test_id.required' => 'Please select a lab test.',
            'lab_test_id.exists' => 'The selected lab test does not exist.',
            'priority.in' => 'The selected priority is invalid.',
        ];
    }
}