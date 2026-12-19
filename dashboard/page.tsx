'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Shield,
  MapPin,
  Phone,
  Clock,
  Users,
  Settings,
  Bell,
  AlertTriangle,
  CheckCircle,
  Navigation,
} from 'lucide-react';
import SOSButton from '@/components/emergency/SOSButton';
import LiveMap from '@/components/maps/LiveMap';
import { Coordinates, EmergencyContact, EmergencyIncident } from '@/types';
import { getCurrentPosition, watchPosition, clearWatch } from '@/lib/location';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationPermission, setLocationPermission] = useState<string>('prompt');
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [activeIncident, setActiveIncident] = useState<EmergencyIncident | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [watchId, setWatchId] = useState<number | null>(null);

  useEffect(() => {
    checkAuth();
    requestLocation();
    fetchContacts();
    checkActiveIncident();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (!response.ok) {
        router.push('/login');
        return;
      }
      const data = await response.json();
      setUser(data.data);
    } catch (error) {
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  };

  const requestLocation = async () => {
    try {
      const position = await getCurrentPosition();
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      });
      setLocationPermission('granted');

      // Start watching position
      const id = watchPosition(
        (pos) => {
          setLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
        },
        (error) => {
          console.error('Location watch error:', error);
        }
      );
      setWatchId(id);
    } catch (error: any) {
      setLocationPermission('denied');
      toast.error('Location permission denied. Some features may not work.');
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await fetch('/api/contacts');
      if (response.ok) {
        const data = await response.json();
        setContacts(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    }
  };

  const checkActiveIncident = async () => {
    try {
      const response = await fetch('/api/incidents?status=active');
      if (response.ok) {
        const data = await response.json();
        if (data.data.length > 0) {
          setActiveIncident(data.data[0]);
        }
      }
    } catch (error) {
      console.error('Failed to check active incident:', error);
    }
  };

  const handleSOSActivate = async () => {
    if (!location) {
      toast.error('Location not available. Please enable location services.');
      return;
    }

    try {
      const response = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'sos',
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to activate SOS');
      }

      const data = await response.json();
      setActiveIncident(data.data);
      toast.success('Emergency SOS activated! Contacts have been notified.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to activate SOS');
    }
  };

  const handleResolveIncident = async () => {
    if (!activeIncident) return;

    try {
      const response = await fetch(`/api/incidents/${activeIncident.id}/resolve`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to resolve incident');
      }

      setActiveIncident(null);
      toast.success('Emergency resolved. Stay safe!');
    } catch (error) {
      toast.error('Failed to resolve incident');
    }
  };

  useEffect(() => {
    return () => {
      if (watchId) {
        clearWatch(watchId);
      }
    };
  }, [watchId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blush-50 via-white to-lavender-50 pb-20 md:pb-8">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-blush-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blush-500 to-rose-500 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-gray-900">SHEGUARD</h1>
              <p className="text-xs text-gray-500">Your Safety Companion</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/settings')}
              className="p-2 rounded-xl hover:bg-blush-50 transition-colors"
            >
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => router.push('/notifications')}
              className="p-2 rounded-xl hover:bg-blush-50 transition-colors relative"
            >
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900">
            Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0]}</span>
          </h2>
          <p className="text-gray-600 mt-1">
            {activeIncident
              ? 'Emergency is active. Help is on the way.'
              : 'You are safe. We are here for you.'}
          </p>
        </motion.div>

        {/* Emergency Status Banner */}
        {activeIncident && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-gradient-to-r from-rose-500 to-red-500 rounded-2xl text-white shadow-glow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 animate-pulse" />
                <div>
                  <p className="font-bold text-lg">EMERGENCY ACTIVE</p>
                  <p className="text-white/90 text-sm">
                    Started at {new Date(activeIncident.startedAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
              <button
                onClick={handleResolveIncident}
                className="px-4 py-2 bg-white text-rose-600 rounded-xl font-semibold hover:bg-rose-50 transition-colors"
              >
                I'm Safe
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - SOS & Quick Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* SOS Button Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <div className="text-center">
                <SOSButton
                  onActivate={handleSOSActivate}
                  isActive={!!activeIncident}
                  disabled={!location}
                />
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-4"
            >
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => router.push('/fake-call')}
                  className="p-4 bg-blush-50 rounded-xl hover:bg-blush-100 transition-colors text-center"
                >
                  <Phone className="w-6 h-6 text-blush-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700">Fake Call</span>
                </button>
                <button
                  onClick={() => router.push('/alarm')}
                  className="p-4 bg-blush-50 rounded-xl hover:bg-blush-100 transition-colors text-center"
                >
                  <Bell className="w-6 h-6 text-blush-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700">Alarm</span>
                </button>
                <button
                  onClick={() => router.push('/safety-timer')}
                  className="p-4 bg-blush-50 rounded-xl hover:bg-blush-100 transition-colors text-center"
                >
                  <Clock className="w-6 h-6 text-blush-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700">Timer</span>
                </button>
                <button
                  onClick={() => router.push('/walk-with-me')}
                  className="p-4 bg-blush-50 rounded-xl hover:bg-blush-100 transition-colors text-center"
                >
                  <Navigation className="w-6 h-6 text-blush-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700">Walk With Me</span>
                </button>
              </div>
            </motion.div>

            {/* Location Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    locationPermission === 'granted' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <MapPin className={`w-5 h-5 ${
                      locationPermission === 'granted' ? 'text-green-600' : 'text-red-600'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">GPS Status</p>
                    <p className={`text-sm ${
                      locationPermission === 'granted' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {locationPermission === 'granted' ? 'Active' : 'Permission Required'}
                    </p>
                  </div>
                </div>
                {location && (
                  <span className="text-xs text-gray-500">
                    ±{Math.round(location.accuracy || 0)}m
                  </span>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Map & Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live Map */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Your Location</h3>
                {location && (
                  <span className="text-xs text-gray-500">
                    {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </span>
                )}
              </div>
              {location ? (
                <LiveMap
                  center={[location.latitude, location.longitude]}
                  userLocation={location}
                  className="h-[300px] md:h-[400px]"
                />
              ) : (
                <div className="h-[300px] md:h-[400px] bg-gray-100 rounded-2xl flex flex-col items-center justify-center gap-3">
                  <MapPin className="w-12 h-12 text-gray-400" />
                  <p className="text-gray-500">Enable location to see your position</p>
                  <button
                    onClick={requestLocation}
                    className="btn-primary text-sm"
                  >
                    Enable Location
                  </button>
                </div>
              )}
            </motion.div>

            {/* Emergency Contacts Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Emergency Contacts</h3>
                <button
                  onClick={() => router.push('/contacts')}
                  className="text-sm text-blush-600 hover:text-blush-700 font-medium"
                >
                  Manage
                </button>
              </div>

              {contacts.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 mb-4">No emergency contacts added yet</p>
                  <button
                    onClick={() => router.push('/contacts')}
                    className="btn-primary text-sm"
                  >
                    Add Contact
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {contacts.slice(0, 3).map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blush-100 rounded-full flex items-center justify-center">
                          <span className="text-blush-600 font-semibold">
                            {contact.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{contact.name}</p>
                          <p className="text-sm text-gray-500">{contact.relationship}</p>
                        </div>
                      </div>
                      {contact.isPrimary && (
                        <span className="status-badge status-active">Primary</span>
                      )}
                    </div>
                  ))}
                  {contacts.length > 3 && (
                    <p className="text-sm text-gray-500 text-center">
                      +{contacts.length - 3} more contacts
                    </p>
                  )}
                </div>
              )}
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Recent Activity</h3>
                <button
                  onClick={() => router.push('/incidents')}
                  className="text-sm text-blush-600 hover:text-blush-700 font-medium"
                >
                  View All
                </button>
              </div>
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <p>No recent emergency activity</p>
                <p className="text-sm">Stay safe!</p>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200 md:hidden z-40">
        <div className="grid grid-cols-5 gap-1 p-2">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex flex-col items-center gap-1 p-2 text-blush-600"
          >
            <Shield className="w-6 h-6" />
            <span className="text-xs font-medium">Home</span>
          </button>
          <button
            onClick={() => router.push('/map')}
            className="flex flex-col items-center gap-1 p-2 text-gray-500"
          >
            <MapPin className="w-6 h-6" />
            <span className="text-xs">Map</span>
          </button>
          <button
            onClick={() => router.push('/contacts')}
            className="flex flex-col items-center gap-1 p-2 text-gray-500"
          >
            <Users className="w-6 h-6" />
            <span className="text-xs">Contacts</span>
          </button>
          <button
            onClick={() => router.push('/safety')}
            className="flex flex-col items-center gap-1 p-2 text-gray-500"
          >
            <AlertTriangle className="w-6 h-6" />
            <span className="text-xs">Safety</span>
          </button>
          <button
            onClick={() => router.push('/profile')}
            className="flex flex-col items-center gap-1 p-2 text-gray-500"
          >
            <Settings className="w-6 h-6" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
