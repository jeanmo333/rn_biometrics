import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '../constants/colors';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const MOCK_TRANSACTIONS = [
  { id: '1', recipient: 'Alice Martin', amount: '125.00', currency: 'USD', date: 'Today 10:42 AM' },
  { id: '2', recipient: 'Bob Lee', amount: '49.99', currency: 'USD', date: 'Yesterday 6:15 PM' },
  { id: '3', recipient: 'Netflix', amount: '15.99', currency: 'USD', date: 'Feb 28, 2026' },
];

export default function HomeScreen({ navigation }: Props) {
  function openPayment(params: {
    amount: string;
    recipient: string;
    currency?: string;
  }) {
    navigation.navigate('PaymentConfirm', params);
  }

  async function handleLogout() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => navigation.replace('Login'),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning 👋</Text>
            <Text style={styles.sub}>Your wallet is secure</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Balance card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available balance</Text>
          <Text style={styles.balance}>$4,820.50</Text>
          <Text style={styles.balanceCurrency}>USD</Text>
        </View>

        {/* Quick actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              openPayment({ amount: '120.00', recipient: 'Carol White', currency: 'USD' })
            }>
            <Text style={styles.actionIcon}>💸</Text>
            <Text style={styles.actionLabel}>Send Money</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              openPayment({ amount: '35.00', recipient: 'Coffee Shop', currency: 'USD' })
            }>
            <Text style={styles.actionIcon}>🛒</Text>
            <Text style={styles.actionLabel}>Pay</Text>
          </TouchableOpacity>
        </View>

        {/* Recent transactions */}
        <Text style={styles.sectionTitle}>Recent transactions</Text>
        <View style={styles.txList}>
          {MOCK_TRANSACTIONS.map(tx => (
            <TouchableOpacity
              key={tx.id}
              style={styles.txRow}
              onPress={() =>
                openPayment({
                  amount: tx.amount,
                  recipient: tx.recipient,
                  currency: tx.currency,
                })
              }>
              <View style={styles.txAvatar}>
                <Text style={styles.txAvatarText}>
                  {tx.recipient.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txRecipient}>{tx.recipient}</Text>
                <Text style={styles.txDate}>{tx.date}</Text>
              </View>
              <Text style={styles.txAmount}>
                -{tx.currency === 'USD' ? '$' : ''}{tx.amount}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  sub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  logoutBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  logoutText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },

  balanceCard: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  balanceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
  balance: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 4,
  },
  balanceCurrency: { color: 'rgba(255,255,255,0.65)', fontSize: 14, marginTop: 2 },

  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  actionIcon: { fontSize: 26 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  txList: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  txAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary + '1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txAvatarText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  txInfo: { flex: 1 },
  txRecipient: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  txDate: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '700', color: Colors.danger },
});
