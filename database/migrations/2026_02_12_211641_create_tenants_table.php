<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tenants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('building_id')->constrained()->cascadeOnDelete();
            $table->foreignId('unit_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('profession')->nullable();
            $table->string('work_location')->nullable();
            $table->unsignedTinyInteger('family_members')->nullable();
            $table->decimal('advance_required', 12, 2)->default(0);
            $table->date('rent_start_date');
            $table->date('agreement_start');
            $table->date('agreement_end');
            $table->string('status')->default('active'); // active, left, notice, blacklisted
            $table->text('note')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tenants');
    }
};
