<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class CourseController extends Controller
{
    protected function filePath(): string
    {
        return storage_path('app/courses.json');
    }

    protected function readCourses(): array
    {
        $path = $this->filePath();

        if (! File::exists($path)) {
            $courses = [
                ['id' => 1, 'title' => 'Mathematics 101'],
                ['id' => 2, 'title' => 'Computer Science 201'],
            ];

            File::put($path, json_encode($courses));

            return $courses;
        }

        $contents = File::get($path);
        $data = json_decode($contents, true);

        if (! is_array($data)) {
            return [];
        }

        return array_map(
            fn ($course) => [
                'id' => isset($course['id']) ? (int) $course['id'] : 0,
                'title' => $course['title'] ?? '',
            ],
            $data
        );
    }

    protected function writeCourses(array $courses): void
    {
        File::put($this->filePath(), json_encode(array_values($courses)));
    }

    public function index()
    {
        $courses = $this->readCourses();

        return response()->json($courses);
    }

    public function show($id)
    {
        $courses = $this->readCourses();
        $course = collect($courses)->firstWhere('id', (int) $id);

        if (! $course) {
            return response()->json(['message' => 'Course not found'], 404);
        }

        return response()->json($course);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $courses = $this->readCourses();
        $nextId = empty($courses) ? 1 : (max(array_column($courses, 'id')) + 1);

        $course = [
            'id' => $nextId,
            'title' => $validated['title'],
        ];

        $courses[] = $course;
        $this->writeCourses($courses);

        return response()->json($course, 201);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $courses = $this->readCourses();
        $index = collect($courses)->search(
            fn ($course) => (int) $course['id'] === (int) $id
        );

        if ($index === false) {
            return response()->json(['message' => 'Course not found'], 404);
        }

        $courses[$index]['title'] = $validated['title'];

        $this->writeCourses($courses);

        return response()->json($courses[$index]);
    }

    public function destroy($id)
    {
        $courses = $this->readCourses();
        $filtered = array_values(
            array_filter(
                $courses,
                fn ($course) => (int) $course['id'] !== (int) $id
            )
        );

        if (count($filtered) === count($courses)) {
            return response()->json(['message' => 'Course not found'], 404);
        }

        $this->writeCourses($filtered);

        return response()->json([], 204);
    }
}
