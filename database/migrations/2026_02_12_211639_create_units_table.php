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
        Schema::create('units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('building_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->decimal('rent_amount', 12, 2)->default(0);
            $table->decimal('advance_required', 12, 2)->default(0);
            $table->decimal('gas_default', 12, 2)->default(0);
            $table->decimal('water_default', 12, 2)->default(0);
            $table->string('electricity_type')->default('fixed'); // fixed, meter
            $table->decimal('internet_default', 12, 2)->default(0);
            $table->decimal('other_default', 12, 2)->default(0);
            $table->string('status')->default('available'); // available, rented, maintenance, reserved
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('units');
    }
};
