import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface CalendarLog {
    log_id: number; // Primary key
    user_id: string; // Foreign key to auth.users
    log_date: string;
    title: string;
    description: string;
}

interface MarkedDates {
    [date: string]: {
        marked: boolean;
        dotColor?: string;
        customStyles?: {
            container?: {
                backgroundColor?: string;
            },
            text?: {
                color?: string
            }
        }
    };
}


export default function CalendarScreen() {
    const { session } = useAuth();
    const [logs, setLogs] = useState<CalendarLog[]>([]);
    const [markedDates, setMarkedDates] = useState<MarkedDates>({});
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [modalVisible, setModalVisible] = useState(false);
    const [currentLog, setCurrentLog] = useState<CalendarLog | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const userID = session?.user?.id;

    // Get today's date in YYYY-MM-DD format (local timezone)
    const today = new Date().toLocaleDateString('en-CA'); // en-CA format is YYYY-MM-DD
    const [calendarCurrent, setCalendarCurrent] = useState<string>(today);
    const [updateTrigger, setUpdateTrigger] = useState(0); // will be used to update the key

    useEffect(() => {
        if (userID) {
            fetchLogs();
        }
    }, [userID]);

    const fetchLogs = async () => {
        if (!userID) return;

        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('calendar_logs')
                .select('*')
                .eq('user_id', userID)
                .order('log_date', { ascending: false });

            if (error) {
                console.error('Error fetching logs:', error);
                Alert.alert('Error', 'Failed to fetch calendar logs.');
                return;
            }

            // console.log('Fetched logs:', data);
            // console.log('Sample dates:', data?.slice(0, 5).map(log => log.log_date));
            setLogs(data || []);
            updateMarkedDates(data || []);
        } catch (error) {
            console.error('Error fetching logs:', error);
            Alert.alert('Error', 'Failed to fetch calendar logs.');
        } finally {
            setLoading(false);
        }
    };

    const updateMarkedDates = (logsData: CalendarLog[]) => {
        const marked: MarkedDates = {};
        
        // mark today's date with purple background
        marked[today] = {
            marked: false,
            customStyles: {
                container: {
                    backgroundColor: '#6765f0'
                },
                text: {
                    color: '#FFFFFF'
                }
            }
        };

        // mark dates with logs with green dots
        logsData.forEach(log => {
            marked[log.log_date] = {
                marked: true,
                dotColor: '#34C759'
            };
            if (log.log_date === today) {
                marked[log.log_date].customStyles = {
                    container: {
                        backgroundColor: '#6765f0'
                    },
                    text: {
                        color: '#FFFFFF'
                    }
                };
            }
        });

        setMarkedDates(marked);
    };

    const handleDayPress = (day: DateData) => {
        const dateString = day.dateString;
        setSelectedDate(dateString);
        
        // check if there's already a log for this date
        const existingLog = logs.find(log => log.log_date === dateString);
        
        if (existingLog) {
            setCurrentLog(existingLog);
            setTitle(existingLog.title);
            setDescription(existingLog.description || '');
        } else {
            setCurrentLog(null);
            setTitle('');
            setDescription('');
        }
        
        setModalVisible(true);
    };

    const saveLog = async () => {
        if (!userID || !selectedDate || !title.trim()) {
            Alert.alert('Error', 'Please enter a title for your log.');
            return;
        }

        setLoading(true);
        try {
            if (currentLog) {
                // update existing log
                const { error } = await supabase
                    .from('calendar_logs')
                    .update({
                        title: title.trim(),
                        description: description.trim()
                    })
                    .eq('log_id', currentLog.log_id);

                if (error) throw error;
            } else {
                // create new log
                const { error } = await supabase
                    .from('calendar_logs')
                    .insert({
                        user_id: userID,
                        log_date: selectedDate,
                        title: title.trim(),
                        description: description.trim()
                    });

                if (error) throw error;
            }

            await fetchLogs();
            setModalVisible(false);
            setTitle('');
            setDescription('');
            setCurrentLog(null);
        } catch (error) {
            console.error('Error saving log:', error);
            Alert.alert('Error', 'Failed to save log. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const deleteLog = async () => {
        if (!currentLog?.log_id) return;

        Alert.alert(
            'Delete Log',
            'Are you sure you want to delete this log?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const { error } = await supabase
                                .from('calendar_logs')
                                .delete()
                                .eq('log_id', currentLog.log_id);

                            if (error) throw error;

                            await fetchLogs();
                            setModalVisible(false);
                            setTitle('');
                            setDescription('');
                            setCurrentLog(null);
                        } catch (error) {
                            console.error('Error deleting log:', error);
                            Alert.alert('Error', 'Failed to delete log. Please try again.');
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const getLogsForDate = (date: string) => {
        return logs.filter(log => log.log_date === date);
    };

    // Helper function to format dates consistently
    const formatDateForDisplay = (dateString: string) => {
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Helper function to compare dates. Used when sorting logs by date
    const compareDates = (dateA: string, dateB: string) => {
        const [yearA, monthA, dayA] = dateA.split('-').map(Number);
        const [yearB, monthB, dayB] = dateB.split('-').map(Number);
        
        if (yearA !== yearB) return yearA - yearB;
        if (monthA !== monthB) return monthA - monthB;
        return dayA - dayB;
    };

    // Used for the "Go to today" button
    const goToToday = () => {
        setCalendarCurrent(new Date().toISOString().slice(0,10));
        setUpdateTrigger(prev => prev+1);
    }

    return (
        <View style={styles.container}>
            {!userID ? (
                <View style={styles.authContainer}>
                    <Text style={styles.authText}>Please sign in to access your calendar.</Text>
                </View>
            ) : (
                <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                    <View style={styles.header}>
                        <View style={styles.headerRow}>
                            <Text style={styles.title}>Calendar</Text>
                            <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
                                <Text style={styles.todayButtonText}>Go to today</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Calendar
                        key={`${calendarCurrent}-${updateTrigger}`}
                        onDayPress={handleDayPress}
                        markingType="custom"
                        markedDates={markedDates}
                        theme={{
                            todayTextColor: '#007AFF',
                            selectedDayBackgroundColor: '#007AFF',
                            selectedDayTextColor: '#ffffff',
                            arrowColor: '#6765f0',
                            monthTextColor: '#6765f0',
                            indicatorColor: '#007AFF',
                            textDayFontWeight: '300',
                            textMonthFontWeight: 'bold',
                            textDayHeaderFontWeight: '300',
                            textDayFontSize: 16,
                            textMonthFontSize: 16,
                            textDayHeaderFontSize: 13
                        }}
                    />
                    
                    {/* Logs Display Section */}
                    <View style={styles.logsSection}>
                        <Text style={styles.logsSectionTitle}>Your Logs</Text>
                        {logs.filter(log => log.log_date >= today).length === 0 ? (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyStateText}>No current logs yet. Tap on a date to create your first log!</Text>
                            </View>
                        ) : (
                            <View style={styles.logsContainer}>
                                {logs
                                    .filter(log => log.log_date >= today)
                                    .sort((a, b) => {
                                        console.log(`Sorting: ${a.log_date} vs ${b.log_date}`);
                                        return compareDates(a.log_date, b.log_date);
                                    })
                                    .map((log) => (
                                        <TouchableOpacity
                                            key={log.log_id}
                                            style={styles.logCard}
                                            onPress={() => {
                                                setSelectedDate(log.log_date);
                                                setCurrentLog(log);
                                                setTitle(log.title);
                                                setDescription(log.description || '');
                                                setModalVisible(true);
                                            }}
                                        >
                                            <View style={styles.logHeader}>
                                                <Text style={styles.logDate}>
                                                    {formatDateForDisplay(log.log_date)}
                                                </Text>
                                                {log.log_date === today && (
                                                    <View style={styles.todayBadge}>
                                                        <Text style={styles.todayBadgeText}>Today</Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text style={styles.logTitle}>{log.title}</Text>
                                            {log.description && (
                                                <Text style={styles.logDescription} numberOfLines={3}>
                                                    {log.description}
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}
                            </View>
                        )}
                    </View>
                    
                    {/* Old Logs Display Section */}
                    <View style={styles.logsSection}>
                        <Text style={styles.logsSectionTitle}>Old Logs</Text>
                        {logs.filter(log => log.log_date < today).length === 0 ? (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyStateText}>
                                    No old logs found. Old logs are from before {formatDateForDisplay(today).split(" ").slice(1).join(" ")}.
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.logsContainer}>
                                {logs
                                    .filter(log => log.log_date < today)
                                    .sort((a, b) => {
                                        console.log(`Sorting old logs: ${a.log_date} vs ${b.log_date}`);
                                        return compareDates(b.log_date, a.log_date);
                                    })
                                    .map((log) => (
                                        <TouchableOpacity
                                            key={log.log_id}
                                            style={styles.logCard}
                                            onPress={() => {
                                                setSelectedDate(log.log_date);
                                                setCurrentLog(log);
                                                setTitle(log.title);
                                                setDescription(log.description || '');
                                                setModalVisible(true);
                                            }}
                                        >
                                            <View style={styles.logHeader}>
                                                <Text style={styles.logDate}>
                                                    {formatDateForDisplay(log.log_date)}
                                                </Text>
                                            </View>
                                            <Text style={styles.logTitle}>{log.title}</Text>
                                            {log.description && (
                                                <Text style={styles.logDescription} numberOfLines={3}>
                                                    {log.description}
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}
                            </View>
                        )}
                    </View>
                    
                    {loading && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color="#007AFF" />
                            <Text style={styles.loadingText}>Loading...</Text>
                        </View>
                    )}
                </ScrollView>
            )}

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
                statusBarTranslucent={true}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>
                            {currentLog ? 'Edit Log' : 'New Log'} - {selectedDate}
                        </Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Title"
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                        />
                        
                        <TextInput
                            style={styles.textArea}
                            placeholder="Description (optional)"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={4}
                            maxLength={500}
                        />
                        
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[styles.button, styles.buttonCancel]}
                                onPress={() => {
                                    setModalVisible(false);
                                    setTitle('');
                                    setDescription('');
                                    setCurrentLog(null);
                                }}
                            >
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            
                            {currentLog && (
                                <TouchableOpacity
                                    style={[styles.button, styles.buttonDelete]}
                                    onPress={deleteLog}
                                >
                                    <Text style={styles.buttonText}>Delete</Text>
                                </TouchableOpacity>
                            )}
                            
                            <TouchableOpacity
                                style={[styles.button, styles.buttonSave]}
                                onPress={saveLog}
                                disabled={loading}
                            >
                                <Text style={styles.buttonText}>
                                    {loading ? 'Saving...' : (currentLog ? 'Update' : 'Save')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        backgroundColor: 'white',
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#e9ecef',
      },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    todayButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
    },
    todayButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        zIndex: 1,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#007AFF',
    },
    scrollContainer: {
        flex: 1,
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '90%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        height: 40,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 10,
        marginBottom: 15,
    },
    textArea: {
        width: '100%',
        height: 100,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 10,
        marginBottom: 20,
        textAlignVertical: 'top',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    button: {
        borderRadius: 8,
        padding: 10,
        elevation: 2,
        minWidth: 80,
        alignItems: 'center',
        opacity: 1,
    },
    buttonSave: {
        backgroundColor: '#007AFF',
    },
    buttonCancel: {
        backgroundColor: '#8E8E93',
    },
    buttonDelete: {
        backgroundColor: '#FF3B30',
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    authContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    authText: {
        fontSize: 18,
        color: '#333',
        textAlign: 'center',
    },
    logsSection: {
        backgroundColor: '#f8f9fa',
        borderTopWidth: 1,
        borderTopColor: '#e9ecef',
    },
    logsSectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        padding: 16,
        paddingBottom: 8,
    },
    logsContainer: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    logCard: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    logHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    logDate: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    todayBadge: {
        backgroundColor: '#6765f0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    todayBadgeText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    logTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    logDescription: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    emptyState: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        minHeight: 100,
    },
    emptyStateText: {
        fontSize: 16,
        color: '#999',
        textAlign: 'center',
        lineHeight: 24,
    },
});
