import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    role: 'ADMIN' | 'AGENT' | 'DISPLAY' | 'KIOSK';
    site_id: number | null;
    created_at: string;
    updated_at: string;
    site?: Site;
    [key: string]: unknown;
}

// SmartQueue Types
export interface Organization {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface Site {
    id: number;
    organization_id: number;
    name: string;
    short_code: string;
    settings: Record<string, any>;
    created_at: string;
    updated_at: string;
    organization?: Organization;
    services?: Service[];
    counters?: Counter[];
    users?: User[];
}

export interface Service {
    id: number;
    site_id: number;
    name: string;
    short_code: string;
    strategy: Record<string, any>;
    is_active: boolean;
    color: string;
    created_at: string;
    updated_at: string;
    waiting_count?: number;
    site?: Site;
    tickets?: Ticket[];
}

export interface Counter {
    id: number;
    site_id: number;
    name: string;
    number: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    site?: Site;
    current_ticket?: Ticket;
}

export interface Ticket {
    id: number;
    site_id: number;
    service_id: number;
    number: string;
    seq: number;
    status: 'CREATED' | 'PENDING' | 'CALLED' | 'IN_SERVICE' | 'DONE' | 'NO_SHOW' | 'CANCELLED';
    priority: number | null;
    channel: 'KIOSK' | 'WEB' | 'WHATSAPP' | 'API';
    counter_id: number | null;
    called_at: string | null;
    finished_at: string | null;
    created_at: string;
    updated_at: string;
    qr_url?: string;
    wait_time?: number;
    service_time?: number;
    site?: Site;
    service?: Service;
    counter?: Counter;
}

export interface Announcement {
    id: number;
    site_id: number;
    message: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    site?: Site;
}

export interface Device {
    id: number;
    site_id: number;
    type: 'KIOSK' | 'DISPLAY';
    token: string;
    last_seen_at: string | null;
    settings: Record<string, any>;
    created_at: string;
    updated_at: string;
    site?: Site;
}

// Page Props Types
export interface KioskPageProps {
    site: Site & {
        services: (Service & { waiting_count: number })[];
        counters: Counter[];
    };
}

export interface OperatorPageProps {
    site: Site & {
        services: (Service & { 
            tickets: Ticket[]; 
            waiting_count: number; 
        })[];
        counters: Counter[];
    };
}

export interface DisplayPageProps extends PageProps {
    site: Site & {
        services: (Service & {
            waiting_count?: number;
            served_count?: number;
            average_wait_time?: number;
        })[];
        counters: Counter[];
        announcements: Announcement[];
    };
    recentTickets: (Ticket & {
        service: Service;
        counter: Counter;
    })[];
    currentDateTime: string;
}

export interface AdminDashboardProps {
    sites: Site[];
    metrics: {
        total_tickets_today: number;
        avg_wait_time: number;
        active_counters: number;
        no_show_rate: number;
    };
}
