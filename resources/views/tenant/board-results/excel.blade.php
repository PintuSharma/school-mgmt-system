<table border="1">
    <thead>
        <tr>
            <th>S.No.</th>
            <th>Roll Number</th>
            <th>Student Name</th>
            <th>Father's Name</th>
            <th>Group</th>
            @foreach ($lookup['subject_columns'] as $column)
                <th>{{ $column['label'] }}</th>
            @endforeach
            <th>Total Marks</th>
            <th>Percentage</th>
            <th>Result</th>
            <th>Division</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($lookup['students'] as $student)
            <tr>
                <td>{{ $student['sn'] }}</td>
                <td>{{ $student['roll_number'] }}</td>
                <td>{{ $student['student_name'] }}</td>
                <td>{{ $student['father_name'] }}</td>
                <td>{{ $student['group_name'] }}</td>
                @foreach ($lookup['subject_columns'] as $column)
                    <td>{{ $student['subjects'][$column['key']] ?? '-' }}</td>
                @endforeach
                <td>{{ $student['total_marks'] }}</td>
                <td>{{ $student['percentage'] }}</td>
                <td>{{ $student['result_status'] }}</td>
                <td>{{ $student['division'] }}</td>
            </tr>
        @endforeach
    </tbody>
</table>
