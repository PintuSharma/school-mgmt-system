<?php

namespace Database\Seeders;

use App\Models\Central\BlogCategory;
use App\Models\Central\BlogComment;
use App\Models\Central\BlogPost;
use App\Models\Central\BlogTag;
use App\Models\User;
use Database\Seeders\Concerns\SeedsBlogContent;
use Illuminate\Database\Seeder;

class BlogSeeder extends Seeder
{
    use SeedsBlogContent;

    public function run(): void
    {
        $authorId = (int) User::query()->value('id');

        if ($authorId === 0) {
            return;
        }

        $this->seedBlogContent(
            BlogCategory::class,
            BlogTag::class,
            BlogPost::class,
            BlogComment::class,
            $authorId
        );
    }
}
