import { useMemo } from 'react';
import {
    Box,
    Card,
    CardContent,
    CircularProgress,
    Typography, Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Grid
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import Chart from 'react-apexcharts';
import { Donation, FilterValue, formatMXN, MetricCard } from './DashboardPage';
import * as React from 'react';

// ==========================================
// 1. VISTA: DASHBOARD PRINCIPAL
// ==========================================

export function MainDashboard({ donations, loading, filterType }: { donations: Donation[]; loading: boolean; filterType: FilterValue; }) {

    const metrics = useMemo(() => {
        const totalDonativos = donations.length;
        const totalAmount = donations.reduce((sum, d) => sum + Number.parseFloat(d.amount || '0'), 0);
        const uniqueDonantes = new Set(donations.map((d) => d.donor_email?.trim().toLowerCase() || d.id)).size;
        const averagePerDonation = totalDonativos > 0 ? totalAmount / totalDonativos : 0;

        return { totalDonativos, totalAmount, uniqueDonantes, averagePerDonation };
    }, [donations]);

    // Procesamiento de datos para los ejes según el filtro activo
    const chartData = useMemo(() => {
        if (filterType === 'today') {
            const categories = Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, '0')}:00`);
            const seriesData = Array(12).fill(0);
            donations.forEach(d => {
                const hour = new Date(d.created_at).getHours();
                const bucketIndex = Math.floor(hour / 2);
                if (bucketIndex >= 0 && bucketIndex < 12) seriesData[bucketIndex] += Number.parseFloat(d.amount || '0');
            });
            return { categories, seriesData, compareLabels: ['Ayer', 'Hoy'] };
        } else if (filterType === 'weekly') {
            const categories = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
            const seriesData = Array(7).fill(0);
            donations.forEach(d => {
                const day = new Date(d.created_at).getDay();
                const dayIndex = day === 0 ? 6 : day - 1;
                if (dayIndex >= 0 && dayIndex < 7) seriesData[dayIndex] += Number.parseFloat(d.amount || '0');
            });
            return { categories, seriesData, compareLabels: ['Sem. Anterior', 'Sem. Actual'] };
        } else {
            const categories: string[] = [];
            const seriesData: number[] = [];
            const tempMap: { [key: string]: number; } = {};
            for (let i = 29; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const label = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
                categories.push(label);
                tempMap[label] = 0;
            }
            donations.forEach(d => {
                const label = new Date(d.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
                if (tempMap[label] !== undefined) tempMap[label] += Number.parseFloat(d.amount || '0');
            });
            categories.forEach(cat => seriesData.push(tempMap[cat]));
            return { categories, seriesData, compareLabels: ['Mes Anterior', 'Mes Actual'] };
        }
    }, [donations, filterType]);

    const evolutionChartOptions = {
        chart: { id: 'evolution-chart', toolbar: { show: false }, fontFamily: 'Inter, sans-serif' },
        stroke: { curve: 'smooth' as const, width: 2 },
        colors: ['#2E62C4'],
        fill: {
            type: 'gradient',
            gradient: { shadeIntensity: 1, opacityFrom: 0.25, opacityTo: 0.02, stops: [0, 90, 100] }
        },
        markers: { size: 4, colors: ['#2E62C4'], strokeColors: '#fff', strokeWidth: 2 },
        xaxis: { categories: chartData.categories, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { labels: { formatter: (val: number) => `$${(val / 1000).toFixed(0)}k` } },
        grid: { borderColor: '#E2E8F0', strokeDashArray: 4 }
    };

    const monthlyCompareOptions = {
        chart: { toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 0, columnWidth: '45%' } },
        colors: ['#D1D5DB', '#0B2463'],
        xaxis: { categories: chartData.compareLabels, axisBorder: { show: false }, axisTicks: { show: false } },
        dataLabels: { enabled: true, formatter: (val: number) => formatMXN(val), style: { colors: ['#475569'], fontSize: '11px' }, offsetY: -20 },
        yaxis: { show: false },
        grid: { show: false }
    };

    const trendOptions = {
        chart: { toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 0, columnWidth: '40%' } },
        colors: ['#0B2463'],
        xaxis: { categories: chartData.categories, axisBorder: { show: false }, axisTicks: { show: false } },
        dataLabels: { enabled: true, formatter: (val: number) => formatMXN(val), style: { colors: ['#475569'], fontSize: '10px' }, offsetY: -20 },
        yaxis: { labels: { formatter: (val: number) => `$${(val / 1000).toFixed(0)}k` } },
        grid: { borderColor: '#E2E8F0', strokeDashArray: 4 }
    };

    return (
        <Box>
            {/* Fila de Tarjetas Métricas */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard title="Total de donativos" value={loading ? '...' : String(metrics.totalDonativos)} percentage="144.9 %" isPositive={true} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard title="Monto acumulado" value={loading ? '...' : formatMXN(metrics.totalAmount)} percentage="23 %" isPositive={true} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard title="Número de donantes" value={loading ? '...' : String(metrics.uniqueDonantes)} percentage="40 %" isPositive={true} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <MetricCard title="Promedio por donativo" value={loading ? '...' : formatMXN(metrics.averagePerDonation)} percentage="144.9 %" isPositive={false} />
                </Grid>
            </Grid>

            {/* Fila Central de Gráficos */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={7.5}>
                    <Card elevation={0} sx={{ borderRadius: '4px', border: '1px solid #eef2f6', height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#0B2463', fontSize: '18px' }}>Evolución de los donativos</Typography>
                            <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>Monto acumulado por día</Typography>
                            {loading ? <CircularProgress color="primary" /> : <Chart options={evolutionChartOptions} series={[{ name: 'Monto acumulado', data: chartData.seriesData }]} type="area" height={260} />}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4.5}>
                    <Card elevation={0} sx={{ borderRadius: '4px', border: '1px solid #eef2f6', height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#0B2463', fontSize: '18px' }}>Comparativo por día</Typography>
                            <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>Actual vs anterior</Typography>
                            <Chart options={monthlyCompareOptions} series={[{ name: 'Monto', data: [metrics.totalAmount * 0.8, metrics.totalAmount] }]} type="bar" height={260} />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Gráfico de Tendencia de Donación Semanal */}
            <Card elevation={0} sx={{ borderRadius: '4px', border: '1px solid #eef2f6', mb: 4 }}>
                <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#0B2463', fontSize: '18px' }}>Tendencia de donación</Typography>
                    <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>Donativos por día</Typography>
                    <Chart options={trendOptions} series={[{ name: 'Donativos', data: chartData.seriesData }]} type="bar" height={260} />
                </CardContent>
            </Card>

            {/* Tabla Estructurada */}
            <Card elevation={0} sx={{ borderRadius: '4px', border: '1px solid #eef2f6' }}>
                <TableContainer component={Paper} elevation={0}>
                    <Table>
                        <TableHead sx={{ bgcolor: '#ffffff', borderBottom: '2px solid #E2E8F0' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: '#0F1E36', fontSize: '12px' }}>FECHA</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#0F1E36', fontSize: '12px' }}>HORA</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#0F1E36', fontSize: '12px' }}>DONANTE</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#0F1E36', fontSize: '12px' }}>CORREO</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F1E36', fontSize: '12px' }}>MONTO <FilterListIcon sx={{ fontSize: '0.9rem', verticalAlign: 'middle', ml: 0.5, color: '#64748B' }} /></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {donations.map((row) => (
                                <TableRow key={row.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                    <TableCell sx={{ color: '#334155' }}>{new Date(row.created_at).toLocaleDateString('es-MX')}</TableCell>
                                    <TableCell sx={{ color: '#334155' }}>{new Date(row.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</TableCell>
                                    <TableCell sx={{ fontWeight: 600, color: '#0F1E36' }}>{row.donor_name || 'Anónimo'}</TableCell>
                                    <TableCell sx={{ color: '#64748B' }}>{row.donor_email || '—'}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, color: '#0B2463' }}>{formatMXN(Number(row.amount))}</TableCell>
                                </TableRow>
                            ))}
                            {donations.length === 0 && !loading && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: '#64748B' }}>No se encontraron donaciones en este rango.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </Box>
    );
}
