<?php

namespace App;

enum TicketStatus: string
{
    case CREATED = 'CREATED';
    case PENDING = 'PENDING';
    case CALLED = 'CALLED';
    case IN_SERVICE = 'IN_SERVICE';
    case DONE = 'DONE';
    case NO_SHOW = 'NO_SHOW';
    case CANCELLED = 'CANCELLED';
}