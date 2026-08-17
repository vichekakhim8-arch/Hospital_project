<?php

namespace App\Http\Requests\Doctor;

use Illuminate\Foundation\Http\FormRequest;

class UpdateScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'day_of_week' => ['required', 'integer', 'between:0,6'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'max_patients' => ['nullable', 'integer', 'min:1', 'max:200'],
            'status' => ['sometimes', 'string', 'in:available,unavailable'],
        ];
    }

    public function messages(): array
    {
        return [
            'day_of_week.required' => 'Please select a day of the week.',
            'day_of_week.between' => 'The day of the week must be between 0 (Sunday) and 6 (Saturday).',
            'start_time.required' => 'The start time is required.',
            'start_time.date_format' => 'The start time must be in HH:MM format.',
            'end_time.required' => 'The end time is required.',
            'end_time.after' => 'The end time must be after the start time.',
            'status.in' => 'The selected status is invalid.',
        ];
    }
}