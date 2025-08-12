import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { supabase } from '../lib/supabase';
import NestedCheckboxTree from '../components/NestedCheckboxTree';

import { sampleData, transform, initCheckedStates, ChecklistNode } from "../util/checklistUtils";

type PatientConfig = {
  user_id: string;
  email: string | null;
  config: Record<string, boolean> | null;
};

const ClientsDashboard: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [patients, setPatients] = useState<PatientConfig[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const baseTree: ChecklistNode[] = useMemo(() => transform(sampleData), []);
  const baseDefaults: Record<string, boolean> = useMemo(() => initCheckedStates(baseTree), [baseTree]);

  useEffect(() => {
    const loadPatients = async () => {
      setIsLoading(true);
      try {
        const { data: patientUsers, error: usersErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_type', 'patient');

        if (usersErr) throw usersErr;

        const patientIds: string[] = (patientUsers || []).map((u: any) => u.id);
        if (patientIds.length === 0) {
          setPatients([]);
          return;
        }

        // Get configs for those patients
        const { data: configs, error: cfgErr } = await supabase
          .from('checklist_configs')
          .select('user_id, config')
          .in('user_id', patientIds);
        if (cfgErr) throw cfgErr;

        const userIdToConfig: Record<string, Record<string, boolean>> = {};
        (configs || []).forEach((row: any) => {
          userIdToConfig[row.user_id] = row.config || {};
        });

        const result: PatientConfig[] = (patientUsers || []).map((u: any) => ({
          user_id: u.id,
          email: u.email ?? null,
          config: userIdToConfig[u.id] || null,
        }));
        setPatients(result);
      } catch (e) {
        console.warn('Failed to load patients:', e);
        setPatients([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadPatients();
  }, []);

  const toggleExpanded = (userId: string) => {
    setExpanded(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const renderPatient = (p: PatientConfig) => {
    return (
      <View key={p.user_id} style={styles.card}>
        <TouchableOpacity onPress={() => toggleExpanded(p.user_id)} style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle} numberOfLines={1} ellipsizeMode="tail">{p.email || p.user_id}</Text>
            <Text style={styles.cardSubtitle} numberOfLines={1} ellipsizeMode="middle">{p.user_id}</Text>
          </View>
          <Text style={styles.cardChevron}>{expanded[p.user_id] ? '▼' : '▶'}</Text>
        </TouchableOpacity>
        {expanded[p.user_id] && (
          <View style={styles.cardBody}>
            <NestedCheckboxTree data={baseTree} checkedStates={p.config ?? baseDefaults} readOnly highlightChecked />
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>Client Dashboard</Text>
      <Text style={styles.subtitle}>View patients and their current checklist selections</Text>
      <View style={{ height: 12 }} />
      {patients.map(p => renderPatient(p))}
      {patients.length === 0 && (
        <Text style={styles.emptyText}>No patients found.</Text>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  cardSubtitle: { fontSize: 12, color: '#888', marginTop: 2 },
  cardChevron: { fontSize: 16, color: '#999' },
  cardBody: { marginTop: 8 },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 40 },
});

export default ClientsDashboard;
