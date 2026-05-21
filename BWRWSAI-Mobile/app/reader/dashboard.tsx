import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  SafeAreaView, FlatList, Modal, Alert
} from 'react-native';
import { useRouter } from 'expo-router';

const MOCK_RESIDENTS = [
  { id: 1, name: 'Juan Dela Cruz', serial: 'MS-2026-101', status: 'pending', prev: 120 },
  { id: 2, name: 'Maria Santos', serial: 'MS-2026-102', status: 'completed', prev: 85, bill: '450.00' },
  { id: 3, name: 'Pedro Penduko', serial: 'MS-2026-103', status: 'pending', prev: 210 },
];

export default function ReaderDashboard() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [residents, setResidents] = useState(MOCK_RESIDENTS);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [reading, setReading] = useState('');
  
  const SYSTEM_RATE = 10.00; // Matches your syncSystemSettings logic

  const filteredResidents = residents.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) || 
    r.serial.includes(search)
  );

  const openReadingModal = (user: any) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const handleSaveReading = () => {
    const currentVal = parseFloat(reading);
    
    if (isNaN(currentVal) || currentVal < 0) {
      Alert.alert("Invalid Input", "Please enter a valid meter reading.");
      return;
    }

    if (currentVal < selectedUser.prev) {
      Alert.alert("Error", `Reading cannot be lower than previous (${selectedUser.prev} m³).`);
      return;
    }

    const consumption = currentVal - selectedUser.prev;
    const totalBill = (consumption * SYSTEM_RATE).toFixed(2);

    const updated = residents.map(r => 
      r.id === selectedUser.id 
        ? { ...r, status: 'completed', bill: totalBill, current: currentVal } 
        : r
    );

    setResidents(updated);
    setModalVisible(false);
    setReading('');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>BWRWSAI</Text>
          <Text style={styles.headerSub}>Meter Reading Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => router.replace('/')}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Area */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>CURRENT RATE</Text>
          <Text style={styles.statValue}>₱{SYSTEM_RATE.toFixed(2)}/m³</Text>
        </View>
        <TouchableOpacity style={[styles.statCard, { backgroundColor: '#2563eb' }]}>
          <Text style={[styles.statLabel, { color: '#fff' }]}>ZONE 8</Text>
          <Text style={[styles.statValue, { color: '#fff', fontSize: 14 }]}>Scan QR Code</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <TextInput 
        style={styles.searchBar}
        placeholder="Search resident or serial..."
        placeholderTextColor="#64748b"
        value={search}
        onChangeText={setSearch}
      />

      {/* Resident List */}
      <FlatList
        data={filteredResidents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.residentCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resName}>{item.name}</Text>
              <Text style={styles.resSerial}>{item.serial}</Text>
            </View>
            
            <View style={styles.actionArea}>
              <View style={[styles.badge, item.status === 'completed' ? styles.badgeSuccess : styles.badgePending]}>
                <Text style={styles.badgeText}>{item.status.toUpperCase()}</Text>
              </View>
              
              {item.status === 'pending' ? (
                <TouchableOpacity style={styles.entryBtn} onPress={() => openReadingModal(item)}>
                  <Text style={styles.entryBtnText}>Enter Reading</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.billText}>₱{item.bill}</Text>
              )}
            </View>
          </View>
        )}
      />

      {/* Meter Input Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Input Meter Reading</Text>
            <Text style={styles.targetName}>{selectedUser?.name}</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Previous Reading:</Text>
              <Text style={styles.infoValue}>{selectedUser?.prev} m³</Text>
            </View>

            <Text style={styles.inputLabel}>Current Reading (m³)</Text>
            <TextInput 
              style={styles.modalInput}
              placeholder="0.00"
              keyboardType="numeric"
              value={reading}
              onChangeText={setReading}
              autoFocus
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleSaveReading}>
              <Text style={styles.submitBtnText}>Submit Reading</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { padding: 20, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#1e40af' },
  headerSub: { fontSize: 12, color: '#64748b' },
  logoutBtn: { backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  statsRow: { flexDirection: 'row', padding: 15, gap: 10 },
  statCard: { flex: 1, backgroundColor: '#fff', padding: 15, borderRadius: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3.84 },
  statLabel: { fontSize: 10, fontWeight: 'bold', color: '#64748b', letterSpacing: 0.5 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#1e40af', marginTop: 4 },
  searchBar: { marginHorizontal: 15, marginBottom: 15, padding: 12, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#cbd5e1', fontSize: 16 },
  residentCard: { backgroundColor: '#fff', marginHorizontal: 15, marginBottom: 10, padding: 15, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
  resName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  resSerial: { fontSize: 12, color: '#64748b', marginTop: 2 },
  actionArea: { alignItems: 'flex-end', gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgePending: { backgroundColor: '#fee2e2' },
  badgeSuccess: { backgroundColor: '#dcfce7' },
  badgeText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 },
  entryBtn: { backgroundColor: '#1e40af', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  entryBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  billText: { fontWeight: 'bold', color: '#22c55e', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)', justifyContent: 'center', alignItems: 'center' },
  modalCard: { width: '85%', backgroundColor: '#fff', borderRadius: 16, padding: 25, elevation: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#1e293b' },
  targetName: { textAlign: 'center', color: '#1e40af', fontWeight: 'bold', marginBottom: 20, fontSize: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  infoLabel: { color: '#64748b', fontSize: 14 },
  infoValue: { fontWeight: 'bold', color: '#1e293b' },
  inputLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#1e293b' },
  modalInput: { borderWidth: 1, borderColor: '#cbd5e1', padding: 15, borderRadius: 8, fontSize: 20, marginBottom: 20, textAlign: 'center', color: '#1e293b' },
  submitBtn: { backgroundColor: '#1e40af', padding: 15, borderRadius: 8, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  closeBtn: { marginTop: 10, padding: 10 },
  cancelText: { textAlign: 'center', color: '#64748b', fontWeight: '600' }
});