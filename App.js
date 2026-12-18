import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Platform,
  SafeAreaView,
  I18nManager,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Network from 'expo-network';
import * as Cellular from 'expo-cellular';
import * as Device from 'expo-device';
import * as IntentLauncher from 'expo-intent-launcher';

I18nManager.allowRTL(true);

// =====================================================
//  عدّل هذه القيم حسب ما تريد
// =====================================================
const APP_NAME = 'Network Osama';
const APP_SUBTITLE = 'تحكم سريع في نمط الشبكة';
const DEV_BADGE = 'تطوير وبرمجة العضابي';
const FOOTER_LINE_1 = 'تطوير وبرمجة العضابي';
const FOOTER_LINE_2 = 'لبرمجة الهواتف الذكية';
const FOOTER_LINE_3 = 'الإصدار 1.0 · يعمل على جميع هواتف أندرويد';
// أرقام واتساب بالصيغة الدولية بدون + أو مسافات
const WHATSAPP_NUMBERS = ['967779293529', '967716128344'];
// =====================================================

const GENERATION_LABELS = {
  0: 'لا توجد شبكة',
  1: '2G',
  2: '3G',
  3: '4G',
  4: '5G',
};

function openSystemSettings(action) {
  if (Platform.OS === 'android') {
    IntentLauncher.startActivityAsync(action).catch(() => {
      IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.WIRELESS_SETTINGS
      );
    });
  } else {
    Linking.openSettings();
  }
}

function openRadioInfo() {
  // يفتح لوحة الاتصال مع كود شاشة معلومات الراديو
  Linking.openURL('tel:*%23*%234636%23*%23').catch(() => {});
}

function openWhatsApp(number) {
  Linking.openURL('https://wa.me/' + number).catch(() => {});
}

function InfoBox({ label, value }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function ModeButton({ title, color, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.modeButton, { borderColor: color }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.modeChevron}>{'‹'}</Text>
      <View style={styles.modeTextWrap}>
        <Text style={[styles.modeTitle, { color }]}>{title}</Text>
        <Text style={styles.modeHint}>فتح شاشة النظام</Text>
      </View>
      <Text style={[styles.modeIcon, { color }]}>{'📶'}</Text>
    </TouchableOpacity>
  );
}

function RowButton({ title, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.rowButton} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.rowChevron}>{'‹'}</Text>
      <Text style={styles.rowTitle}>{title}</Text>
      <Text style={styles.rowIcon}>{icon}</Text>
    </TouchableOpacity>
  );
}

export default function App() {
  const [carrier, setCarrier] = useState('—');
  const [generation, setGeneration] = useState(0);
  const [connected, setConnected] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    try {
      const state = await Network.getNetworkStateAsync();
      setConnected(!!state.isConnected);
    } catch (e) {}
    try {
      const name = await Cellular.getCarrierNameAsync();
      if (name) setCarrier(name);
    } catch (e) {}
    try {
      const gen = await Cellular.getCellularGenerationAsync();
      if (typeof gen === 'number') setGeneration(gen);
    } catch (e) {}
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const deviceLine =
    (Device.brand || '') +
    ' ' +
    (Device.modelName || '') +
    ' · أندرويد ' +
    (Device.osVersion || '');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* الترويسة */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>{'📡'}</Text>
          </View>
          <Text style={styles.appName}>{APP_NAME}</Text>
          <Text style={styles.appSubtitle}>{APP_SUBTITLE}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{DEV_BADGE}</Text>
          </View>
        </View>

        {/* بطاقة الشبكة الحالية */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>الشبكة الحالية</Text>
          <Text style={styles.carrierName}>{carrier}</Text>
          <View style={styles.infoGrid}>
            <InfoBox label="نوع الشبكة" value={GENERATION_LABELS[generation] || '—'} />
            <InfoBox label="قوة الإشارة" value={connected ? 'متصلة' : '—'} />
            <InfoBox label="البيانات" value={connected ? 'متصلة' : 'غير متصلة'} />
            <InfoBox label="الشريحة" value={carrier !== '—' ? 'جاهزة' : '—'} />
          </View>
          <Text style={styles.deviceLine}>{deviceLine}</Text>
          <TouchableOpacity onPress={() => setRefreshKey((k) => k + 1)}>
            <Text style={styles.refresh}>{'🔄 تحديث'}</Text>
          </TouchableOpacity>
        </View>

        {/* تغيير نمط الشبكة */}
        <Text style={styles.sectionTitle}>تغيير نمط الشبكة</Text>
        <Text style={styles.sectionHint}>يفتح شاشة النظام الرسمية للتحويل</Text>
        <View style={styles.modeGrid}>
          <ModeButton
            title="فقط 2G"
            color="#facc15"
            onPress={() => openSystemSettings(IntentLauncher.ActivityAction.DATA_ROAMING_SETTINGS)}
          />
          <ModeButton
            title="فقط 3G"
            color="#22d3ee"
            onPress={() => openSystemSettings(IntentLauncher.ActivityAction.DATA_ROAMING_SETTINGS)}
          />
          <ModeButton
            title="فقط 4G"
            color="#4ade80"
            onPress={() => openSystemSettings(IntentLauncher.ActivityAction.DATA_ROAMING_SETTINGS)}
          />
          <ModeButton
            title="تلقائي 5G"
            color="#c084fc"
            onPress={() => openSystemSettings(IntentLauncher.ActivityAction.DATA_ROAMING_SETTINGS)}
          />
        </View>

        {/* ملاحظة */}
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            ملاحظة: أندرويد يمنع التطبيقات من تغيير النمط مباشرة لأسباب أمنية، لذلك يفتح
            التطبيق شاشة النظام المخصصة (معلومات الراديو أو شبكة الجوال) لتغيير النمط
            بضغطة واحدة.
          </Text>
        </View>

        {/* إعدادات الشبكة */}
        <Text style={styles.sectionTitle}>إعدادات الشبكة</Text>
        <Text style={styles.sectionHint}>اختصارات مباشرة</Text>
        <RowButton
          title="إعدادات الشبكة المحمولة"
          icon="📱"
          onPress={() => openSystemSettings(IntentLauncher.ActivityAction.DATA_ROAMING_SETTINGS)}
        />
        <RowButton
          title="مشغّلو الشبكة"
          icon="🌐"
          onPress={() => openSystemSettings(IntentLauncher.ActivityAction.NETWORK_OPERATOR_SETTINGS)}
        />
        <RowButton
          title="معلومات الراديو (كود النظام)"
          icon="🗼"
          onPress={openRadioInfo}
        />
        <RowButton
          title="استهلاك البيانات"
          icon="📊"
          onPress={() => openSystemSettings(IntentLauncher.ActivityAction.DATA_USAGE_SETTINGS)}
        />

        {/* واتساب */}
        <Text style={styles.sectionTitle}>تواصل معنا على واتساب</Text>
        <Text style={styles.sectionHint}>الدعم والاستفسار</Text>
        {WHATSAPP_NUMBERS.map((num) => (
          <TouchableOpacity
            key={num}
            style={styles.waButton}
            onPress={() => openWhatsApp(num)}
            activeOpacity={0.85}
          >
            <Text style={styles.waHint}>اضغط للمحادثة</Text>
            <Text style={styles.waNumber}>{'واتساب +' + num}</Text>
            <Text style={styles.waIcon}>{'💬'}</Text>
          </TouchableOpacity>
        ))}

        {/* التذييل */}
        <View style={styles.footer}>
          <Text style={styles.footerGold}>{FOOTER_LINE_1}</Text>
          <Text style={styles.footerText}>{FOOTER_LINE_2}</Text>
          <Text style={styles.footerDim}>{FOOTER_LINE_3}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a1628' },
  container: { padding: 16, paddingBottom: 40 },
  header: { alignItems: 'center', marginTop: 8, marginBottom: 16 },
  logoBox: {
    width: 84,
    height: 84,
    borderRadius: 22,
    backgroundColor: '#12263f',
    borderWidth: 1,
    borderColor: '#22d3ee',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  logoIcon: { fontSize: 40 },
  appName: { color: '#ffffff', fontSize: 26, fontWeight: 'bold' },
  appSubtitle: { color: '#9fb3c8', fontSize: 14, marginTop: 4 },
  badge: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#facc15',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  badgeText: { color: '#facc15', fontSize: 13 },
  card: {
    backgroundColor: '#12263f',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e4a73',
    padding: 16,
    marginBottom: 20,
  },
  cardLabel: { color: '#9fb3c8', fontSize: 13, textAlign: 'right' },
  carrierName: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 12,
  },
  infoGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  infoBox: {
    width: '48%',
    backgroundColor: '#0d1d33',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  infoLabel: { color: '#9fb3c8', fontSize: 12, textAlign: 'right' },
  infoValue: { color: '#ffffff', fontSize: 16, fontWeight: '600', textAlign: 'right', marginTop: 2 },
  deviceLine: { color: '#7a8ba0', fontSize: 12, textAlign: 'center', marginTop: 4 },
  refresh: { color: '#22d3ee', textAlign: 'center', marginTop: 8, fontSize: 14 },
  sectionTitle: { color: '#ffffff', fontSize: 20, fontWeight: 'bold', textAlign: 'right' },
  sectionHint: { color: '#9fb3c8', fontSize: 13, textAlign: 'right', marginBottom: 10 },
  modeGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  modeButton: {
    width: '48%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#12263f',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  modeChevron: { color: '#9fb3c8', fontSize: 20, marginLeft: 6 },
  modeTextWrap: { flex: 1 },
  modeTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'right' },
  modeHint: { color: '#9fb3c8', fontSize: 11, textAlign: 'right', marginTop: 2 },
  modeIcon: { fontSize: 22, marginRight: 6 },
  noteBox: {
    backgroundColor: '#0d1d33',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e4a73',
    padding: 12,
    marginBottom: 20,
  },
  noteText: { color: '#9fb3c8', fontSize: 13, textAlign: 'right', lineHeight: 20 },
  rowButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#12263f',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e4a73',
    padding: 14,
    marginBottom: 10,
  },
  rowChevron: { color: '#9fb3c8', fontSize: 20, marginLeft: 8 },
  rowTitle: { flex: 1, color: '#ffffff', fontSize: 16, textAlign: 'right' },
  rowIcon: { fontSize: 20, marginRight: 8 },
  waButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#22c55e',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  waHint: { color: '#dcfce7', fontSize: 12, marginLeft: 8 },
  waNumber: { flex: 1, color: '#ffffff', fontSize: 17, fontWeight: 'bold', textAlign: 'right' },
  waIcon: { fontSize: 22, marginRight: 8 },
  footer: { alignItems: 'center', marginTop: 16 },
  footerGold: { color: '#facc15', fontSize: 16, fontWeight: 'bold' },
  footerText: { color: '#ffffff', fontSize: 13, marginTop: 2 },
  footerDim: { color: '#7a8ba0', fontSize: 11, marginTop: 2 },
});
