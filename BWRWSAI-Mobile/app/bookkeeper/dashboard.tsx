import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Modal, SafeAreaView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, Plus, LogOut, FileText } from 'lucide-react-native';

export default function BookkeeperDashboard() {
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');
  
  // State for the bill list (starting with your Juan Dela Cruz sample)
  const [bills, setBills] = useState([
    { id: '1', dogTag: 'DT-101', date: '2024-03-15', name: 'Juan Dela Cruz', reading: '1450', total: '850.00', status: 'Paid' }
  ]);

  // Form States
  const [customer, setCustomer] = useState('');
  const [reading, setReading] = useState('');
  const [rate, setRate] = useState('12.50');

  const handleCreateBill = () => {
    const totalAmount = (parseFloat(reading) * parseFloat(rate)).toFixed(2);
    const newBill = {
      id: Math.random().toString(),
      dogTag: `DT-${Math.floor(100 + Math.random() * 899)}`,
      date: new Date().toISOString().split('T')[0],
      name: customer,
      reading: reading,
      total: totalAmount,
      status: 'Pending'
    };

    setBills([newBill, ...bills]);
    setModalVisible(false);
    setCustomer('');
    setReading('');
  };

  const filteredBills = bills.filter(bill => 
    bill.name.toLowerCase().includes(search.toLowerCase()) || 
    bill.dogTag.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Navbar Translation */}
      <View style={styles.navbar}>
        <View>
          <Text style={styles.logoText}>UtilityPay</Text>
          <Text style={styles.logoSub}>Bookkeeper Panel</Text>
        </View>
        <TouchableOpacity onPress={() => router.replace('/')} style={styles.logoutBtn}>
          <LogOut color="white" size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Billing Logs</Text>
          <TouchableOpacity style={styles.createBtn} onPress={() => setModalVisible(true)}>
            <Plus color="white" size={18} />
            <Text style={styles.createBtnText}>New Bill</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Search color="#64748b" size={20} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search Resident or Dog Tag..."
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Table replacement: Card List */}
        <FlatList
          data={filteredBills}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.billCard}>
              <View style={styles.cardHeader}>
                <View style={styles.dogTagContainer}>
                  <Text style={styles.dogTagText}>{item.dogTag}</Text>
                </View>
                <Text style={[styles.statusText, item.status === 'Paid' ? styles.paid : styles.pending]}>
                  {item.status}
                </Text>
              </View>
              
              <Text style={styles.customerName}>{item.name}</Text>
              
              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.label}>Reading: {item.reading} m³</Text>
                  <Text style={styles.dateText}>{item.date}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.amountText}>₱{item.total}</Text>
                  <TouchableOpacity style={styles.viewBtn}>
                    <Text style={styles.viewBtnText}>View Invoice</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      </View>

      {/* Modal Translation */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Generate New Bill</Text>
            
            <Text style={styles.inputLabel}>Customer Name</Text>
            <TextInput style={styles.input} value={customer} onChangeText={setCustomer} placeholder="Enter Name" />

            <Text style={styles.inputLabel}>Current Reading (m³)</Text>
            <TextInput style={styles.input} value={reading} onChangeText={setReading} placeholder="0" keyboardType="numeric" />

            <Text style={styles.inputLabel}>Rate per m³ (₱)</Text>
            <TextInput style={styles.input} value={rate} onChangeText={setRate} keyboardType="numeric" />

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreateBill}>
              <Text style={styles.submitBtnText}>Generate Invoice</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  navbar: { backgroundColor: '#1e293b', padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logoText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  logoSub: { color: '#94a3b8', fontSize: 12 },
  logoutBtn: { backgroundColor: '#ef4444', padding: 8, borderRadius: 6 },
  content: { flex: 1, padding: 15 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1e293b' },
  createBtn: { backgroundColor: '#2563eb', flexDirection: 'row', padding: 10, borderRadius: 8, alignItems: 'center' },
  createBtnText: { color: 'white', fontWeight: 'bold', marginLeft: 5 },
  searchBox: { flexDirection: 'row', backgroundColor: 'white', padding: 12, borderRadius: 10, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
  billCard: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  dogTagContainer: { backgroundColor: '#e2e8f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: '#cbd5e1' },
  dogTagText: { fontFamily: 'monospace', fontWeight: 'bold', color: '#1e293b' },
  statusText: { fontWeight: 'bold' },
  paid: { color: '#22c55e' },
  pending: { color: '#f59e0b' },
  customerName: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, alignItems: 'flex-end' },
  label: { color: '#64748b', fontSize: 14 },
  dateText: { color: '#94a3b8', fontSize: 12 },
  amountText: { fontSize: 18, fontWeight: 'bold', color: '#2563eb' },
  viewBtn: { marginTop: 5 },
  viewBtnText: { color: '#2563eb', fontWeight: '600', textDecorationLine: 'underline' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', width: '90%', padding: 25, borderRadius: 15 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#1e293b', marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16 },
  submitBtn: { backgroundColor: '#2563eb', padding: 15, borderRadius: 8, alignItems: 'center' },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { marginTop: 10, padding: 10, alignItems: 'center' },
  cancelBtnText: { color: '#64748b', fontWeight: '600' }
});