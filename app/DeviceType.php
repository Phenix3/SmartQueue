<?php

namespace App;

enum DeviceType: string
{
    case KIOSK = 'KIOSK';
    case DISPLAY = 'DISPLAY';
    case OPERATOR_TERMINAL = 'OPERATOR_TERMINAL';
}
