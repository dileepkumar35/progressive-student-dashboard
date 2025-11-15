import React, { useState, useRef } from 'react';
import { styled } from '@mui/material/styles';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Badge,
  Collapse,
  useMediaQuery,
  useTheme,
  Container
} from '@mui/material';
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Dashboard,
  School,
  Book,
  Timeline,
  AccountCircle,
  Logout,
  NotificationsActive,
  Settings,
  ChevronRight,
  ExpandMore,
  ExpandLess,
  LibraryBooks,
  PlayCircleOutline,
  EmojiEvents,
  Assessment
} from '@mui/icons-material';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SessionSwitcher from './SessionSwitcher';
import NotificationCenter from './NotificationCenter';

// Styled components following GTL-MUI design patterns
const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: '#232536',
  boxShadow: 'none',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  position: 'sticky',
  top: 0,
  zIndex: theme.zIndex.drawer + 1,
}));

const NavLogo = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
  cursor: 'pointer',
  transition: 'transform 0.2s ease',
  '&:hover': {
    transform: 'scale(1.02)',
  },
}));

const LogoText = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  fontSize: '1.25rem',
  lineHeight: 1.2,
  color: '#fff',
  marginLeft: theme.spacing(1.5),
  '&:hover': {
    color: '#ffda1b',
  },
}));

const MenuButton = styled(Button)(({ theme }) => ({
  color: '#fff',
  textTransform: 'none',
  padding: theme.spacing(1, 1.5),
  borderRadius: '4px',
  fontSize: '0.95rem',
  fontWeight: 500,
  letterSpacing: '0.02em',
  position: 'relative',
  '&:hover': {
    color: '#ffda1b',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: '50%',
    width: 0,
    height: '2px',
    backgroundColor: '#ffda1b',
    transition: 'all 0.3s ease',
  },
  '&:hover::after': {
    width: '80%',
    left: '10%',
  },
}));

const StyledDrawer = styled(Drawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    width: 280,
    boxSizing: 'border-box',
    backgroundColor: '#fafafa',
  },
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1, 2),
  backgroundColor: '#232536',
  color: '#fff',
  justifyContent: 'space-between',
  minHeight: '64px',
}));

const StyledListItemButton = styled(ListItemButton)(({ theme, level = 0 }) => ({
  padding: theme.spacing(1, 2, 1, 2 + level * 2),
  borderRadius: '4px',
  margin: theme.spacing(0.5, 1),
  '&:hover': {
    backgroundColor: 'rgba(35, 37, 54, 0.08)',
  },
  '&.active': {
    backgroundColor: 'rgba(255, 218, 27, 0.1)',
    borderLeft: '3px solid #ffda1b',
  },
}));

const EnhancedNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState(null);
  const [expandedMenus, setExpandedMenus] = useState({});
  const [submenuAnchor, setSubmenuAnchor] = useState(null);
  const [activeSubmenu, setActiveSubmenu] = useState(null);

  // Menu configuration based on user role
  const getMenuItems = () => {
    const isStudent = user?.role === 'student';
    const isMentor = user?.role === 'mentor';

    if (isStudent) {
      return [
        { text: 'Dashboard', icon: <Dashboard />, path: '/student/dashboard' },
        {
          text: 'Courses',
          icon: <School />,
          submenu: [
            { text: 'Browse Courses', icon: <LibraryBooks />, path: '/courses' },
            { text: 'My Courses', icon: <PlayCircleOutline />, path: '/my-courses' },
            { text: 'Achievements', icon: <EmojiEvents />, path: '/achievements' },
          ],
        },
        { text: 'Progress', icon: <Timeline />, path: '/progress' },
        { text: 'Assessments', icon: <Assessment />, path: '/assessments' },
      ];
    }

    if (isMentor) {
      return [
        { text: 'Dashboard', icon: <Dashboard />, path: '/mentor/dashboard' },
        { text: 'Students', icon: <School />, path: '/mentor/students' },
        { text: 'Analytics', icon: <Assessment />, path: '/mentor/analytics' },
      ];
    }

    return [];
  };

  const menuItems = getMenuItems();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenu = (event) => {
    setProfileMenuAnchor(event.currentTarget);
  };

  const handleCloseProfileMenu = () => {
    setProfileMenuAnchor(null);
  };

  const handleNotifications = (event) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleCloseNotifications = () => {
    setNotificationsAnchor(null);
  };

  const handleLogout = () => {
    const currentRole = user?.role;
    
    // Remove current session
    logout();
    
    // Check if another session exists
    const otherRole = currentRole === 'student' ? 'mentor' : 'student';
    const otherUser = localStorage.getItem(`user_${otherRole}`);
    
    if (otherUser) {
      // Navigate to the other session's dashboard
      const path = otherRole === 'mentor' ? '/mentor/dashboard' : '/student/dashboard';
      navigate(path);
      window.location.reload(); // Reload to update context
    } else {
      // No other sessions, go to login
      navigate('/login');
    }
    
    handleCloseProfileMenu();
  };

  const handleLogoutAll = () => {
    // Remove all sessions
    localStorage.removeItem('token_student');
    localStorage.removeItem('user_student');
    localStorage.removeItem('token_mentor');
    localStorage.removeItem('user_mentor');
    
    navigate('/login');
    window.location.reload();
  };

  const handleNavigation = (path) => {
    navigate(path);
    setMobileOpen(false);
    handleCloseProfileMenu();
  };

  const toggleSubmenu = (text, event) => {
    if (activeSubmenu === text) {
      setActiveSubmenu(null);
      setSubmenuAnchor(null);
    } else {
      setActiveSubmenu(text);
      setSubmenuAnchor(event.currentTarget);
    }
  };

  const closeSubmenu = () => {
    setActiveSubmenu(null);
    setSubmenuAnchor(null);
  };

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  // Desktop Menu Items
  const renderDesktopMenu = () => (
    <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
      {menuItems.map((item) =>
        item.submenu ? (
          <Box key={item.text} sx={{ position: 'relative' }}>
            <MenuButton
              endIcon={<ExpandMore />}
              onClick={(e) => toggleSubmenu(item.text, e)}
            >
              {item.text}
            </MenuButton>
            <Menu
              anchorEl={submenuAnchor}
              open={activeSubmenu === item.text}
              onClose={closeSubmenu}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 200,
                  borderRadius: 2,
                  boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
                },
              }}
            >
              {item.submenu.map((subItem) => (
                <MenuItem
                  key={subItem.text}
                  onClick={() => {
                    handleNavigation(subItem.path);
                    closeSubmenu();
                  }}
                  sx={{
                    py: 1,
                    px: 2,
                    '&:hover': {
                      backgroundColor: 'rgba(35, 37, 54, 0.08)',
                    },
                  }}
                >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      {subItem.icon}
                    </ListItemIcon>
                    <ListItemText>{subItem.text}</ListItemText>
                  </MenuItem>
                ))}
              </Menu>
          </Box>
        ) : (
          <MenuButton
            key={item.text}
            onClick={() => handleNavigation(item.path)}
            sx={{
              color: isActivePath(item.path) ? '#ffda1b' : '#fff',
              fontWeight: isActivePath(item.path) ? 600 : 500,
            }}
          >
            {item.text}
          </MenuButton>
        )
      )}
    </Box>
  );

  // Mobile Drawer
  const renderMobileDrawer = () => (
    <StyledDrawer
      variant="temporary"
      anchor="left"
      open={mobileOpen}
      onClose={handleDrawerToggle}
      ModalProps={{ keepMounted: true }}
    >
      <DrawerHeader>
        <NavLogo onClick={() => handleNavigation('/dashboard')}>
          <Dashboard sx={{ fontSize: 32, color: '#ffda1b' }} />
          <LogoText>PSD</LogoText>
        </NavLogo>
        <IconButton onClick={handleDrawerToggle} sx={{ color: '#fff' }}>
          <CloseIcon />
        </IconButton>
      </DrawerHeader>

      <Divider />

      <Box sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              backgroundColor: '#ffda1b',
              color: '#232536',
              fontWeight: 600,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {user?.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.role === 'mentor' ? 'Mentor' : 'Student'}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider />

      <List sx={{ flexGrow: 1, pt: 2 }}>
        {menuItems.map((item) => (
          <React.Fragment key={item.text}>
            <StyledListItemButton
              onClick={() =>
                item.submenu
                  ? toggleSubmenu(item.text)
                  : handleNavigation(item.path)
              }
              className={isActivePath(item.path) ? 'active' : ''}
            >
              <ListItemIcon sx={{ minWidth: 40, color: '#232536' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
              {item.submenu &&
                (expandedMenus[item.text] ? <ExpandLess /> : <ChevronRight />)}
            </StyledListItemButton>

            {item.submenu && (
              <Collapse in={expandedMenus[item.text]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.submenu.map((subItem) => (
                    <StyledListItemButton
                      key={subItem.text}
                      level={1}
                      onClick={() => handleNavigation(subItem.path)}
                      className={isActivePath(subItem.path) ? 'active' : ''}
                    >
                      <ListItemIcon sx={{ minWidth: 36, color: '#666' }}>
                        {subItem.icon}
                      </ListItemIcon>
                      <ListItemText primary={subItem.text} />
                    </StyledListItemButton>
                  ))}
                </List>
              </Collapse>
            )}
          </React.Fragment>
        ))}
      </List>
    </StyledDrawer>
  );

  return (
    <>
      <StyledAppBar>
        <Container maxWidth="xl">
          <Toolbar disableGutters>
            {/* Mobile menu button */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>

            {/* Logo */}
            <NavLogo onClick={() => handleNavigation('/dashboard')}>
              <Dashboard sx={{ fontSize: 32, color: '#ffda1b' }} />
              <LogoText>Progressive Student Dashboard</LogoText>
            </NavLogo>

            <Box sx={{ flexGrow: 1 }} />

            {/* Desktop Menu */}
            {renderDesktopMenu()}

            {/* Right side icons */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
              {/* Notifications */}
              <IconButton 
                onClick={handleNotifications}
                sx={{ 
                  color: '#ffffff',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' }
                }}
              >
                <Badge badgeContent={3} color="error">
                  <NotificationsActive sx={{ color: '#ffffff' }} />
                </Badge>
              </IconButton>

              {/* Session Switcher */}
              <SessionSwitcher />

              {/* Profile Avatar */}
              <IconButton onClick={handleProfileMenu} sx={{ p: 0.5 }}>
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    backgroundColor: '#ffda1b',
                    color: '#232536',
                    fontWeight: 600,
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase()}
                </Avatar>
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </StyledAppBar>

      {/* Mobile Drawer */}
      {renderMobileDrawer()}

      {/* Profile Menu */}
      <Menu
        anchorEl={profileMenuAnchor}
        open={Boolean(profileMenuAnchor)}
        onClose={handleCloseProfileMenu}
        PaperProps={{
          sx: {
            mt: 1.5,
            minWidth: 200,
            borderRadius: 2,
            boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {user?.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            {user?.email}
          </Typography>
          <Chip
            label={user?.role === 'mentor' ? 'Mentor Session' : 'Student Session'}
            size="small"
            sx={{
              mt: 0.5,
              backgroundColor: user?.role === 'mentor' ? '#232536' : '#ffda1b',
              color: user?.role === 'mentor' ? '#ffda1b' : '#232536',
              fontWeight: 600,
              fontSize: { xs: '0.65rem', sm: '0.7rem' },
              height: { xs: 22, sm: 24 },
              maxWidth: '100%',
              '& .MuiChip-label': {
                px: { xs: 1, sm: 1.5 },
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }
            }}
          />
        </Box>
        <Divider />
        <MenuItem onClick={() => handleNavigation('/profile')}>
          <ListItemIcon>
            <AccountCircle fontSize="small" />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleNavigation('/settings')}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: 'error.main' }}>
            {(() => {
              const otherRole = user?.role === 'student' ? 'mentor' : 'student';
              const hasOtherSession = localStorage.getItem(`user_${otherRole}`);
              return hasOtherSession ? 'Logout (Switch to Other Session)' : 'Logout';
            })()}
          </ListItemText>
        </MenuItem>
        {(() => {
          const studentSession = localStorage.getItem('user_student');
          const mentorSession = localStorage.getItem('user_mentor');
          const hasBothSessions = studentSession && mentorSession;
          
          if (hasBothSessions) {
            return (
              <MenuItem onClick={handleLogoutAll}>
                <ListItemIcon>
                  <Logout fontSize="small" color="error" />
                </ListItemIcon>
                <ListItemText sx={{ color: 'error.main', fontWeight: 600 }}>
                  Logout All Sessions
                </ListItemText>
              </MenuItem>
            );
          }
          return null;
        })()}
      </Menu>

      {/* Notifications Center */}
      <NotificationCenter 
        anchorEl={notificationsAnchor} 
        onClose={handleCloseNotifications}
      />
    </>
  );
};

export default EnhancedNavbar;
