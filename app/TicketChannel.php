<?php

namespace App;

enum TicketChannel: string
{
    case KIOSK = 'KIOSK';
    case WEB = 'WEB';
    case WHATSAPP = 'WHATSAPP';
    case API = 'API';
}
