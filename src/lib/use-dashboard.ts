'use client';

import type { Dashboard } from './tipos';
import { useConsulta } from './use-consulta';

export const useDashboard = () => useConsulta<Dashboard>('/dashboard');
