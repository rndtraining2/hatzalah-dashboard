import { useEffect, useMemo, useState } from 'react'
import {
    Box,
    Card,
    CardContent,
    CircularProgress,
    Typography,
    Select,
    MenuItem,
    FormControl,
    List,
    ListItem,
    ListItemButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Grid
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import BarChartIcon from '@mui/icons-material/BarChart'
import FilterListIcon from '@mui/icons-material/FilterList'
import Chart from 'react-apexcharts'

// --- TIPOS ---
type Donation = {
    id: string
    amount: string
    currency: string
    description?: string
    donor_name?: string | null
    donor_email?: string | null
    external_reference?: string
    terminal_id?: string
    status: string
    created_at: string
    updated_at: string
}

type FilterValue = 'today' | 'weekly' | 'monthly'
type ActiveTab = 'dashboard' | 'satisfaction'

// --- UTILS ---
function formatMXN(amount: number) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        maximumFractionDigits: 0,
    }).format(amount)
}

// --- COMPONENTE DE TARJETA MÉTRICA ESTILIZADO ---
function MetricCard({
    title,
    value,
    percentage,
    isPositive
}: {
    title: string
    value: string
    percentage: string
    isPositive: boolean
}) {
    return (
        <Card elevation={0} sx={{ borderRadius: '4px', bgcolor: '#ffffff', p: 1, height: '100%' }}>
            <CardContent sx={{ p: '16px !important' }}>
                <Typography variant="body2" sx={{ color: '#1E293B', fontWeight: 500, mb: 1.5, fontSize: '15px' }}>
                    {title}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#0B2463', mb: 2, fontSize: '28px', letterSpacing: '-0.02em' }}>
                    {value}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: isPositive ? '#4CAF50' : '#F44336'
                    }} />
                    <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, color: isPositive ? '#4CAF50' : '#F44336', fontSize: '13px' }}
                    >
                        {percentage}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    )
}

// ==========================================
// 1. VISTA: DASHBOARD PRINCIPAL
// ==========================================
export function MainDashboard({ donations, loading, filterType }: { donations: Donation[], loading: boolean, filterType: FilterValue }) {

    const metrics = useMemo(() => {
        const totalDonativos = donations.length
        const totalAmount = donations.reduce((sum, d) => sum + Number.parseFloat(d.amount || '0'), 0)
        const uniqueDonantes = new Set(donations.map((d) => d.donor_email?.trim().toLowerCase() || d.id)).size
        const averagePerDonation = totalDonativos > 0 ? totalAmount / totalDonativos : 0

        return { totalDonativos, totalAmount, uniqueDonantes, averagePerDonation }
    }, [donations])

    // Procesamiento de datos para los ejes según el filtro activo
    const chartData = useMemo(() => {
        if (filterType === 'today') {
            const categories = Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, '0')}:00`)
            const seriesData = Array(12).fill(0)
            donations.forEach(d => {
                const hour = new Date(d.created_at).getHours()
                const bucketIndex = Math.floor(hour / 2)
                if (bucketIndex >= 0 && bucketIndex < 12) seriesData[bucketIndex] += Number.parseFloat(d.amount || '0')
            })
            return { categories, seriesData, compareLabels: ['Ayer', 'Hoy'] }
        } else if (filterType === 'weekly') {
            const categories = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
            const seriesData = Array(7).fill(0)
            donations.forEach(d => {
                const day = new Date(d.created_at).getDay()
                const dayIndex = day === 0 ? 6 : day - 1
                if (dayIndex >= 0 && dayIndex < 7) seriesData[dayIndex] += Number.parseFloat(d.amount || '0')
            })
            return { categories, seriesData, compareLabels: ['Sem. Anterior', 'Sem. Actual'] }
        } else {
            const categories: string[] = []
            const seriesData: number[] = []
            const tempMap: { [key: string]: number } = {}
            for (let i = 29; i >= 0; i--) {
                const date = new Date()
                date.setDate(date.getDate() - i)
                const label = date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
                categories.push(label)
                tempMap[label] = 0
            }
            donations.forEach(d => {
                const label = new Date(d.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
                if (tempMap[label] !== undefined) tempMap[label] += Number.parseFloat(d.amount || '0')
            })
            categories.forEach(cat => seriesData.push(tempMap[cat]))
            return { categories, seriesData, compareLabels: ['Mes Anterior', 'Mes Actual'] }
        }
    }, [donations, filterType])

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
    }

    const monthlyCompareOptions = {
        chart: { toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 0, columnWidth: '45%' } },
        colors: ['#D1D5DB', '#0B2463'],
        xaxis: { categories: chartData.compareLabels, axisBorder: { show: false }, axisTicks: { show: false } },
        dataLabels: { enabled: true, formatter: (val: number) => formatMXN(val), style: { colors: ['#475569'], fontSize: '11px' }, offsetY: -20 },
        yaxis: { show: false },
        grid: { show: false }
    }

    const trendOptions = {
        chart: { toolbar: { show: false } },
        plotOptions: { bar: { borderRadius: 0, columnWidth: '40%' } },
        colors: ['#0B2463'],
        xaxis: { categories: chartData.categories, axisBorder: { show: false }, axisTicks: { show: false } },
        dataLabels: { enabled: true, formatter: (val: number) => formatMXN(val), style: { colors: ['#475569'], fontSize: '10px' }, offsetY: -20 },
        yaxis: { labels: { formatter: (val: number) => `$${(val / 1000).toFixed(0)}k` } },
        grid: { borderColor: '#E2E8F0', strokeDashArray: 4 }
    }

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
    )
}

// ==========================================
// 2. VISTA: ANALÍTICA SATISFACCIÓN
// ==========================================
export function SatisfactionDashboard() {
    return (
        <Box sx={{ p: 2, bgcolor: '#ffffff', borderRadius: '4px' }}>
            <Typography variant="h6" sx={{ color: '#0B2463', fontWeight: 700 }}>Módulo de Analítica de Satisfacción</Typography>
        </Box>
    )
}

// ==========================================
// 3. ENVOLTORIO MAESTRO
// ==========================================
export function DashboardPage() {
    const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard')
    const [selectedFilter, setSelectedFilter] = useState<FilterValue>('today')
    const [donations, setDonations] = useState<Donation[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const controller = new AbortController()
        const url = `http://localhost:8686/api/donations/?limit=50&filter=${selectedFilter}`

        setLoading(true)

        fetch(url, { signal: controller.signal })
            .then((res) => res.json())
            .then((data: Donation[]) => {
                setDonations(Array.isArray(data) ? data : [])
            })
            .catch(() => {
                if (controller.signal.aborted) return
                // Backup estático en base al diseño adjuntado
                setDonations([
                    {
                        id: "1",
                        amount: "104400.00",
                        currency: "MXN",
                        donor_name: "Ivan Renteria",
                        donor_email: "renteria.ivang@gmail.com",
                        status: "success",
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                ])
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })

        return () => controller.abort()
    }, [selectedFilter])

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F0F4F8', width: '100%' }}>

            {/* SIDEBAR SLIM CORPORATIVO (#0B2463) */}
            <Box sx={{ width: 90, bgcolor: '#0B2463', color: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, py: 3 }}>
                {/* Logo Hatzalah en Sidebar */}
                <Box sx={{ width: 48, height: 48, display: 'grid', placeItems: 'center', mb: 4 }}>
                    <Box component="span" sx={{ fontSize: '24px', fontWeight: 900 }}>H</Box>
                </Box>

                <List sx={{ width: '100%', px: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <ListItem disablePadding>
                        <ListItemButton
                            onClick={() => setActiveTab('dashboard')}
                            sx={{
                                justifyContent: 'center',
                                borderRadius: '4px',
                                py: 1.5,
                                bgcolor: activeTab === 'dashboard' ? 'rgba(255,255,255,0.15)' : 'transparent',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
                            }}
                        >
                            <DashboardIcon sx={{ color: '#ffffff', fontSize: '26px' }} />
                        </ListItemButton>
                    </ListItem>

                    <ListItem disablePadding>
                        <ListItemButton
                            onClick={() => setActiveTab('satisfaction')}
                            sx={{
                                justifyContent: 'center',
                                borderRadius: '4px',
                                py: 1.5,
                                bgcolor: activeTab === 'satisfaction' ? 'rgba(255,255,255,0.15)' : 'transparent',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
                            }}
                        >
                            <BarChartIcon sx={{ color: '#ffffff', fontSize: '26px' }} />
                        </ListItemButton>
                    </ListItem>
                </List>
            </Box>

            {/* ÁREA DE CONTENIDO */}
            <Box sx={{ flexGrow: 1, p: 5, overflowY: 'auto', width: 'calc(100% - 90px)' }}>
                {/* Header Superior */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#0B2463', fontSize: '28px', letterSpacing: '-0.02em' }}>
                            {activeTab === 'dashboard' ? 'Dashboard principal' : 'Analítica Satisfacción'}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5, fontSize: '14px' }}>
                            Indicadores clave de la campaña
                        </Typography>
                    </Box>

                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <Select
                            value={selectedFilter}
                            onChange={(e) => setSelectedFilter(e.target.value as FilterValue)}
                            sx={{
                                bgcolor: '#ffffff',
                                borderRadius: '4px',
                                '.MuiOutlinedInput-notchedOutline': { borderColor: '#E2E8F0' },
                                fontWeight: 500,
                                color: '#1E293B',
                                fontSize: '14px'
                            }}
                        >
                            <MenuItem value="today">Hoy</MenuItem>
                            <MenuItem value="weekly">Semana</MenuItem>
                            <MenuItem value="monthly">Mes</MenuItem>
                        </Select>
                    </FormControl>
                </Box>

                {activeTab === 'dashboard' ? (
                    <MainDashboard donations={donations} loading={loading} filterType={selectedFilter} />
                ) : (
                    <SatisfactionDashboard />
                )}
            </Box>
        </Box>
    )
}