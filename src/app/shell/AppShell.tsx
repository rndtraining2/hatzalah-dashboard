import type { PropsWithChildren } from 'react'
import { Box, List, ListItem, ListItemButton, Typography } from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import BarChartIcon from '@mui/icons-material/BarChart'

const logoUrl = new URL('../../assets/logohatzalah.png', import.meta.url).href

export function AppShell({ children }: PropsWithChildren) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#eef2f8' }}>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Box
          component="aside"
          sx={{
            width: 280,
            bgcolor: '#2A4C6E',
            color: '#ffffff',
            py: 4,
            px: 3,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.2 }}>
              H
            </Typography>
          </Box>

          <List sx={{ p: 0 }}>
            <ListItem disablePadding>
              <ListItemButton
                sx={{
                  justifyContent: 'center',
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                <DashboardIcon />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                sx={{
                  justifyContent: 'center',
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                <BarChartIcon />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>

        <Box sx={{ flex: 1, p: { xs: 3, sm: 4, lg: 5 }, bgcolor: '#eef2f8' }}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
