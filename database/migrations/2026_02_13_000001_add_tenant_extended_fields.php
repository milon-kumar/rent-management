<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->string('nid_number')->nullable()->after('name');
            $table->string('nid_image')->nullable()->after('nid_number');
            $table->string('phone1')->nullable()->after('nid_image');
            $table->string('phone2')->nullable()->after('phone1');
            $table->string('relation_status')->default('tenant')->after('status'); // owner, tenant, family_member, other
            $table->boolean('agreement_accepted')->default(false)->after('relation_status');
            $table->timestamp('agreement_accepted_at')->nullable()->after('agreement_accepted');
        });
    }

    public function down(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn([
                'nid_number', 'nid_image', 'phone1', 'phone2',
                'relation_status', 'agreement_accepted', 'agreement_accepted_at',
            ]);
        });
    }
};
