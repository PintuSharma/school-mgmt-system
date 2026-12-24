<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;
use Yajra\DataTables\EloquentDataTable;

class YajraDataTableResponder
{
    public static function make(EloquentDataTable $dataTable, callable $transformer): JsonResponse
    {
        $results = $dataTable->prepareQuery()->results();
        $payload = $dataTable->toJson()->getData(true);
        $payload['data'] = $results->map($transformer)->values()->all();

        return response()->json($payload);
    }
}
