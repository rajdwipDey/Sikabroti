export const colors = {
  primary: '#4F46E5',
  primaryLight: '#EEF2FF',
  accent: '#F59E0B',
  success: '#10B981',
  danger: '#EF4444',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

export const formatPrice = (n: number) => (n === 0 ? 'Free' : `₹${n.toLocaleString('en-IN')}`);

export const formatDuration = (min: number) =>
  min >= 60 ? `${Math.floor(min / 60)}h ${min % 60 ? `${min % 60}m` : ''}`.trim() : `${min}m`;
