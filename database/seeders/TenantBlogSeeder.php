<?php

namespace Database\Seeders;

use App\Models\Tenant\BlogCategory;
use App\Models\Tenant\BlogComment;
use App\Models\Tenant\BlogPost;
use App\Models\Tenant\BlogTag;
use App\Models\Tenant\User;
use Database\Seeders\Concerns\SeedsBlogContent;
use Illuminate\Database\Seeder;

class TenantBlogSeeder extends Seeder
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
