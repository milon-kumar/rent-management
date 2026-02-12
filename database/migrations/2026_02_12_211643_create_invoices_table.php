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
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('building_id')->constrained()->cascadeOnDelete();
            $table->foreignId('unit_id')->constrained()->cascadeOnDelete();
            $table->string('month', 7); // YYYY-MM
            $table->decimal('rent_amount', 12, 2)->default(0);
            $table->decimal('gas', 12, 2)->default(0);
            $table->decimal('water', 12, 2)->default(0);
            $table->decimal('electricity', 12, 2)->default(0);
            $table->decimal('internet', 12, 2)->default(0);
            $table->decimal('other', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2);
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['tenant_id', 'month']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
