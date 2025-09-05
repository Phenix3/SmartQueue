<?php

use App\TicketStatus;
use App\TicketChannel;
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
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('site_id')->constrained()->onDelete('cascade');
            $table->foreignId('service_id')->constrained()->onDelete('cascade');
            $table->string('number', 10)->unique();
            $table->integer('seq');
            $table->enum('status', array_column(TicketStatus::cases(), 'value'))->default(TicketStatus::CREATED->value);
            $table->integer('priority')->nullable();
            $table->enum('channel', array_column(TicketChannel::cases(), 'value'))->default(TicketChannel::KIOSK->value);
            $table->foreignId('counter_id')->nullable()->constrained()->onDelete('set null');
            $table->timestamp('called_at')->nullable();
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();
            
            $table->index(['site_id', 'service_id', 'status']);
            $table->index(['service_id', 'seq']);
            $table->index('status');
            $table->unique(['service_id', 'seq', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
