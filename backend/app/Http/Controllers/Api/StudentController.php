<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class StudentController extends Controller
{
    protected function filePath(): string
    {
        return storage_path('app/students.json');
    }

    protected function readStudents(): array
    {
        $path = $this->filePath();

        if (! File::exists($path)) {
            $students = [
                ['id' => 1, 'name' => 'Alice', 'email' => 'alice@example.com'],
                ['id' => 2, 'name' => 'Bob', 'email' => 'bob@example.com'],
            ];

            File::put($path, json_encode($students));

            return $students;
        }

        $contents = File::get($path);
        $data = json_decode($contents, true);

        if (! is_array($data)) {
            return [];
        }

        return array_map(
            fn ($student) => [
                'id' => isset($student['id']) ? (int) $student['id'] : 0,
                'name' => $student['name'] ?? '',
                'email' => $student['email'] ?? '',
            ],
            $data
        );
    }

    protected function writeStudents(array $students): void
    {
        File::put($this->filePath(), json_encode(array_values($students)));
    }

    public function index()
    {
        $students = $this->readStudents();

        return response()->json($students);
    }

    public function show($id)
    {
        $students = $this->readStudents();
        $student = collect($students)->firstWhere('id', (int) $id);

        if (! $student) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        return response()->json($student);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
        ]);

        $students = $this->readStudents();
        $nextId = empty($students) ? 1 : (max(array_column($students, 'id')) + 1);

        $student = [
            'id' => $nextId,
            'name' => $validated['name'],
            'email' => $validated['email'],
        ];

        $students[] = $student;
        $this->writeStudents($students);

        return response()->json($student, 201);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
        ]);

        $students = $this->readStudents();
        $index = collect($students)->search(
            fn ($student) => (int) $student['id'] === (int) $id
        );

        if ($index === false) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        $students[$index]['name'] = $validated['name'];
        $students[$index]['email'] = $validated['email'];

        $this->writeStudents($students);

        return response()->json($students[$index]);
    }

    public function destroy($id)
    {
        $students = $this->readStudents();
        $filtered = array_values(
            array_filter(
                $students,
                fn ($student) => (int) $student['id'] !== (int) $id
            )
        );

        if (count($filtered) === count($students)) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        $this->writeStudents($filtered);

        return response()->json([], 204);
    }
}
