import type { PropsWithChildren } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import { NavLink } from 'react-router-dom'

const navItems = [
  { label: 'Resumen', to: '/' },
  { label: 'Donativos', to: '/' },
  { label: 'Donantes', to: '/' },
  { label: 'Reportes', to: '/' },
]

const logoUrl = new URL('../../assets/logohatzalah.png', import.meta.url).href

export function AppShell({ children }: PropsWithChildren) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#eef2f8' }}>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/*<Box*/}
        {/*  component="aside"*/}
        {/*  sx={{*/}
        {/*    width: 280,*/}
        {/*    bgcolor: '#2A4C6E',*/}
        {/*    color: '#ffffff',*/}
        {/*    py: 4,*/}
        {/*    px: 3,*/}
        {/*    display: 'flex',*/}
        {/*    flexDirection: 'column',*/}
        {/*  }}*/}
        {/*>*/}
        {/*  <Box sx={{ mb: 5, display: 'flex', alignItems: 'center', gap: 2 }}>*/}
        {/*    <Box*/}
        {/*      component="img"*/}
        {/*      src={logoUrl}*/}
        {/*      alt="Hatzalah logo"*/}
        {/*      sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: '#ffffff', p: 0.75 }}*/}
        {/*    />*/}
        {/*    <Box>*/}
        {/*      <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.2 }}>*/}
        {/*        Hatzalah México*/}
        {/*      </Typography>*/}
        {/*      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.72)' }}>*/}
        {/*        Dashboard*/}
        {/*      </Typography>*/}
        {/*    </Box>*/}
        {/*  </Box>*/}

        {/*  <Stack spacing={1.25}>*/}
        {/*    {navItems.map((item) => (*/}
        {/*      <NavLink key={item.label} to={item.to} end style={{ textDecoration: 'none' }}>*/}
        {/*        {({ isActive }) => (*/}
        {/*          <Button*/}
        {/*            variant="text"*/}
        {/*            sx={{*/}
        {/*              justifyContent: 'flex-start',*/}
        {/*              color: '#ffffff',*/}
        {/*              textTransform: 'none',*/}
        {/*              px: 1.5,*/}
        {/*              py: 1.75,*/}
        {/*              borderRadius: 3,*/}
        {/*              backgroundColor: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',*/}
        {/*              fontWeight: isActive ? 700 : 500,*/}
        {/*              borderLeft: isActive ? '4px solid #00a38a' : '4px solid transparent',*/}
        {/*              '&:hover': {*/}
        {/*                backgroundColor: 'rgba(255,255,255,0.12)',*/}
        {/*              },*/}
        {/*            }}*/}
        {/*          >*/}
        {/*            {item.label}*/}
        {/*          </Button>*/}
        {/*        )}*/}
        {/*      </NavLink>*/}
        {/*    ))}*/}
        {/*  </Stack>*/}
        {/*</Box>*/}

        <Box sx={{ flex: 1, p: { xs: 3, sm: 4, lg: 5 }, bgcolor: '#eef2f8' }}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
