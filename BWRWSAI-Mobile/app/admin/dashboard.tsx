import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Users, Droplets, TrendingUp, Settings, LogOut } from 'lucide-react-native'; // You may need: npx expo install lucide-react-native

export default function AdminDashboard() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Admin Panel</Text>
          <Text style={styles.subHeader}>BWRWSAI System Control</Text>
        </View>
        <TouchableOpacity onPress={() => router.replace('/')}>
          <LogOut color="#ef4444" size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Requirement 6.2: Financial Analytics Summary */}
        <Text style={styles.sectionTitle}>System Overview</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <TrendingUp color="#2563eb" size={20} />
            <Text style={styles.statValue}>₱12,450</Text>
            <Text style={styles.statLabel}>Daily Collection</Text>
          </View>
          <View style={styles.statCard}>
            <Users color="#2563eb" size={20} />
            <Text style={styles.statValue}>1,240</Text>
            <Text style={styles.statLabel}>Active Users</Text>
          </View>
        </View>

        {/* Requirement 6.1 & 6.3: Management Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.iconBox, { backgroundColor: '#dbeafe' }]}>
            <Users color="#2563eb" size={24} />
          </View>
          <View style={styles.actionText}>
            <Text style={styles.actionTitle}>Manage Staff Accounts</Text>
            <Text style={styles.actionSub}>Create or delete reader/bookkeeper roles</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.iconBox, { backgroundColor: '#fef3c7' }]}>
            <Droplets color="#d97706" size={24} />
          </View>
          <View style={styles.actionText}>
            <Text style={styles.actionTitle}>Configure Water Rates</Text>
            <Text style={styles.actionSub}>Update price per cubic meter</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.iconBox, { backgroundColor: '#dcfce7' }]}>
            <Settings color="#16a34a" size={24} />
          </View>
          <View style={styles.actionText}>
            <Text style={styles.actionTitle}>System Maintenance</Text>
            <Text style={styles.actionSub}>Database backup and audit logs</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  welcome: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  subHeader: { fontSize: 14, color: '#64748b' },
  scrollContent: { padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 15, marginTop: 10 },
  statsRow: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  statCard: { 
    flex: 1, 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 12, 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10
  },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#0f172a', marginVertical: 5 },
  statLabel: { fontSize: 12, color: '#64748b' },
  actionItem: { 
    flexDirection: 'row', 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginBottom: 12,
    elevation: 1
  },
  iconBox: { padding: 10, borderRadius: 10, marginRight: 15 },
  actionText: { flex: 1 },
  actionTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  actionSub: { fontSize: 12, color: '#64748b', marginTop: 2 }
});