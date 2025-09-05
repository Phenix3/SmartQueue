import { Service } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

interface ServiceButtonProps {
    service: Service & { waiting_count: number };
    onClick: () => void;
    disabled?: boolean;
}

export function ServiceButton({ service, onClick, disabled = false }: ServiceButtonProps) {
    return (
        <Button
            onClick={onClick}
            disabled={disabled || !service.is_active}
            className="h-32 w-full flex flex-col items-center justify-center gap-4 text-lg font-semibold relative"
            style={{
                backgroundColor: service.is_active ? service.color : '#gray',
                borderColor: service.color,
                color: 'white'
            }}
            variant="default"
        >
            {/* Badge avec nombre en attente */}
            <Badge 
                className="absolute -top-2 -right-2 bg-white text-black border-2"
                style={{ borderColor: service.color }}
            >
                <Users className="w-3 h-3 mr-1" />
                {service.waiting_count}
            </Badge>

            {/* Nom du service */}
            <div className="text-center">
                <div className="text-2xl font-bold mb-1">{service.short_code}</div>
                <div className="text-sm font-medium opacity-90">{service.name}</div>
            </div>

            {/* Indication statut */}
            {!service.is_active && (
                <div className="text-xs opacity-70">Service fermé</div>
            )}
        </Button>
    );
}