<?php

namespace App;

enum UserRole: string
{
    case ADMIN = 'ADMIN';
    case MANAGER = 'MANAGER';
    case OPERATOR = 'OPERATOR';
    case AGENT = 'AGENT';
    case DISPLAY = 'DISPLAY';
    case KIOSK = 'KIOSK';
}