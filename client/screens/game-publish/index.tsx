import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { GradientButton } from '@/components/GlassButton';
import { createStyles } from './styles';
import { createGame, getVenueList, uploadFiles, polishText } from '@/services/api';
import type { Venue } from '@/types';
import Toast from 'react-native-toast-message';

export default function GamePublishScreen() {
  const { theme, isDark } = useTheme();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [gameDate, setGameDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [maxParticipants, setMaxParticipants] = useState('4');
  const [cost, setCost] = useState('50');
  const [minLevel, setMinLevel] = useState('1');
  const [maxLevel, setMaxLevel] = useState('9');
  const [loading, setLoading] = useState(false);
  const [showVenuePicker, setShowVenuePicker] = useState(false);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [polishing, setPolishing] = useState(false);
  const [polishResult, setPolishResult] = useState<string | null>(null);

  const handleSelectVenue = useCallback(async () => {
    try {
      const response = await getVenueList({ pageNum: 1, pageSize: 20 });
      if (response.code === 200 && response.data) {
        // 接口返回的是 records 字段而不是 list
        setVenues((response.data as any).records || []);
        setShowVenuePicker(true);
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '获取场馆列表失败',
      });
    }
  }, []);

  // 选择媒体文件（图片或视频）
  const handlePickMedia = useCallback(async () => {
    try {
      // 请求权限
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('提示', '需要相册权限才能选择图片和视频');
        return;
      }

      // 打开相册选择
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        maxSelectedImages: 9 - selectedMedia.length, // 最多 9 张
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setUploading(true);
        
        // 准备上传的文件
        const filesToUpload = result.assets.map(asset => ({
          uri: asset.uri,
          fileName: asset.fileName || `file_${Date.now()}`,
          mimeType: asset.mimeType || (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
        }));

        // 调用后端上传接口
        const uploadResponse = await uploadFiles(filesToUpload);
        
        if (uploadResponse.code === 200 && uploadResponse.data) {
          // 上传成功，将返回的 URL 添加到选中列表
          const newUrls = Array.isArray(uploadResponse.data)
            ? uploadResponse.data.map((item: any) => item.url)
            : [uploadResponse.data.url];
          
          setSelectedMedia(prev => [...prev, ...newUrls]);
          Toast.show({
            type: 'success',
            text1: '成功',
            text2: `已上传 ${newUrls.length} 个文件`,
          });
        } else {
          throw new Error(uploadResponse.message || '上传失败');
        }
      }
    } catch (error) {
      console.error('Pick media error:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '选择或上传文件失败',
      });
    } finally {
      setUploading(false);
    }
  }, [selectedMedia.length]);

  // 删除已选择的媒体
  const handleRemoveMedia = useCallback((index: number) => {
    setSelectedMedia(prev => prev.filter((_, i) => i !== index));
  }, []);

  // 智能润色描述内容
  const handlePolish = useCallback(async () => {
    if (!content.trim()) {
      Toast.show({
        type: 'info',
        text1: '提示',
        text2: '请先输入描述内容',
      });
      return;
    }

    setPolishing(true);
    try {
      const response = await polishText(content.trim());
      
      console.log('[AI润色] 接口响应:', response);
      
      if (response && response.polishedText) {
        // 显示自定义弹窗
        setPolishResult(response.polishedText);
      } else {
        console.error('[AI润色] 失败响应:', response);
        Toast.show({
          type: 'error',
          text1: '错误',
          text2: '润色失败',
        });
      }
    } catch (error) {
      console.error('[AI润色] 异常:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '网络错误，请稍后重试',
      });
    } finally {
      setPolishing(false);
    }
  }, [content]);

  // 处理确认替换
  const handleConfirmPolish = useCallback(() => {
    if (polishResult) {
      setContent(polishResult);
      setPolishResult(null);
      Toast.show({
        type: 'success',
        text1: '成功',
        text2: '描述已替换为润色版本',
      });
    }
  }, [polishResult]);

  // 处理取消润色
  const handleCancelPolish = useCallback(() => {
    setPolishResult(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!title.trim()) {
      Toast.show({
        type: 'info',
        text1: '提示',
        text2: '请输入标题',
      });
      return;
    }
    if (!gameDate.trim()) {
      Toast.show({
        type: 'info',
        text1: '提示',
        text2: '请选择日期',
      });
      return;
    }
    if (!startTime.trim() || !endTime.trim()) {
      Toast.show({
        type: 'info',
        text1: '提示',
        text2: '请选择时间',
      });
      return;
    }
    if (!selectedVenue) {
      Toast.show({
        type: 'info',
        text1: '提示',
        text2: '请选择场馆',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await createGame({
        title: title.trim(),
        content: content.trim(),
        gameDate: gameDate,
        startTime: startTime,
        endTime: endTime,
        courtId: selectedVenue.id,
        maxParticipants: parseInt(maxParticipants) || 4,
        cost: parseFloat(cost) || 50,
        minLevel: parseInt(minLevel) || 1,
        maxLevel: parseInt(maxLevel) || undefined,
        coverMedia: selectedMedia.length > 0 ? selectedMedia : undefined,
      });

      if (response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '成功',
          text2: '发布成功',
          onHide: () => {
            router.back();
          },
        });
      } else {
        Toast.show({
          type: 'error',
          text1: '提示',
          text2: response.message || '发布失败',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '网络错误',
      });
    } finally {
      setLoading(false);
    }
  }, [title, content, gameDate, startTime, endTime, selectedVenue, maxParticipants, cost, minLevel, maxLevel, selectedMedia, router]);

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <DecorativeBackground>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 标题 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>标题</Text>
            <TextInput
              style={styles.input}
              placeholder="输入约球标题"
              placeholderTextColor={theme.textMuted}
              value={title}
              onChangeText={setTitle}
              maxLength={50}
            />
          </View>

          {/* 内容 */}
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>描述</Text>
              <TouchableOpacity 
                style={styles.polishButton} 
                onPress={handlePolish}
                disabled={polishing || !content.trim()}
              >
                <FontAwesome6 
                  name="wand-magic-sparkles" 
                  size={14} 
                  color={polishing || !content.trim() ? theme.textMuted : theme.primary} 
                />
                <Text style={[
                  styles.polishButtonText,
                  (polishing || !content.trim()) && styles.polishButtonTextDisabled
                ]}>
                  {polishing ? '润色中...' : 'AI润色'}
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="描述一下约球的详细信息..."
              placeholderTextColor={theme.textMuted}
              value={content}
              onChangeText={setContent}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* 媒体选择 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>图片和视频</Text>
            <TouchableOpacity 
              style={styles.mediaPickerButton} 
              onPress={handlePickMedia}
              disabled={uploading || selectedMedia.length >= 9}
            >
              <FontAwesome6 name="camera" size={18} color={uploading || selectedMedia.length >= 9 ? theme.textMuted : theme.primary} />
              <Text style={[
                styles.mediaPickerText,
                (uploading || selectedMedia.length >= 9) && styles.mediaPickerTextDisabled
              ]}>
                {uploading ? '上传中...' : selectedMedia.length >= 9 ? '已达上限' : '添加图片/视频'}
              </Text>
              {(selectedMedia.length > 0 && !uploading) && (
                <Text style={styles.mediaCountText}>{selectedMedia.length}/9</Text>
              )}
            </TouchableOpacity>

            {/* 媒体预览 */}
            {selectedMedia.length > 0 && (
              <View style={styles.mediaPreviewContainer}>
                <FlatList
                  data={selectedMedia}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, index) => `media_${index}`}
                  renderItem={({ item, index }) => {
                    const isVideo = item.includes('.mp4') || item.includes('.mov');
                    return (
                      <View style={styles.mediaItemWrapper}>
                        <Image source={{ uri: item }} style={styles.mediaPreview} />
                        {isVideo && (
                          <View style={styles.videoIndicator}>
                            <FontAwesome6 name="play-circle" size={24} color="#FFFFFF" />
                          </View>
                        )}
                        <TouchableOpacity 
                          style={styles.removeMediaButton}
                          onPress={() => handleRemoveMedia(index)}
                        >
                          <FontAwesome6 name="xmark" size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    );
                  }}
                />
              </View>
            )}
          </View>

          {/* 日期时间 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>时间</Text>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <View style={styles.inputWrapper}>
                  <FontAwesome6 name="calendar" size={14} color={theme.textMuted} style={styles.inputIcon} />
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={gameDate}
                    onChange={(e) => setGameDate(e.target.value)}
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      fontSize: 15,
                      color: theme.textPrimary,
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  />
                </View>
              </View>
              <View style={styles.halfInput}>
                <View style={styles.inputWrapper}>
                  <FontAwesome6 name="clock" size={14} color={theme.textMuted} style={styles.inputIcon} />
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      fontSize: 15,
                      color: theme.textPrimary,
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  />
                </View>
              </View>
            </View>
            <View style={[styles.row, { marginTop: Spacing.md }]}>
              <View style={styles.halfInput}>
                <View style={styles.inputWrapper}>
                  <FontAwesome6 name="clock" size={14} color={theme.textMuted} style={styles.inputIcon} />
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      fontSize: 15,
                      color: theme.textPrimary,
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* 场馆选择 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>场馆</Text>
            <TouchableOpacity style={styles.pickerButton} onPress={handleSelectVenue}>
              <FontAwesome6 name="location-dot" size={14} color={theme.textMuted} style={styles.inputIcon} />
              <Text style={[styles.pickerText, !selectedVenue && styles.pickerPlaceholder]}>
                {selectedVenue ? selectedVenue.name : '选择场馆'}
              </Text>
              <FontAwesome6 name="chevron-down" size={14} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          {/* 场馆选择 Modal */}
          <Modal
            visible={showVenuePicker}
            transparent
            animationType="slide"
            onRequestClose={() => setShowVenuePicker(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>选择场馆</Text>
                  <TouchableOpacity onPress={() => setShowVenuePicker(false)}>
                    <FontAwesome6 name="xmark" size={20} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                
                {venues.length === 0 ? (
                  <View style={styles.emptyState}>
                    <ActivityIndicator size="large" color={theme.primary} />
                    <Text style={{ color: theme.textMuted, marginTop: Spacing.md }}>暂无场馆</Text>
                  </View>
                ) : (
                  <FlatList
                    data={venues}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.venueItem,
                          selectedVenue?.id === item.id && styles.venueItemSelected
                        ]}
                        onPress={() => {
                          setSelectedVenue(item);
                          setShowVenuePicker(false);
                        }}
                      >
                        <View style={styles.venueInfo}>
                          <Text style={styles.venueName}>{item.name}</Text>
                          <Text style={styles.venueAddress} numberOfLines={1}>
                            {item.address}
                          </Text>
                        </View>
                        <View style={styles.venuePrice}>
                          <Text style={styles.priceText}>¥{item.pricePerHour}/h</Text>
                          {selectedVenue?.id === item.id && (
                            <FontAwesome6 name="circle-check" size={20} color={theme.primary} />
                          )}
                        </View>
                      </TouchableOpacity>
                    )}
                  />
                )}
              </View>
            </View>
          </Modal>

          {/* 人数和费用 */}
          <View style={styles.section}>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.sectionTitle}>人数</Text>
                <View style={styles.inputWrapper}>
                  <FontAwesome6 name="users" size={14} color={theme.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputInner}
                    placeholder="人数"
                    placeholderTextColor={theme.textMuted}
                    value={maxParticipants}
                    onChangeText={setMaxParticipants}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.sectionTitle}>人均费用</Text>
                <View style={styles.inputWrapper}>
                  <FontAwesome6 name="yen-sign" size={14} color={theme.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputInner}
                    placeholder="费用"
                    placeholderTextColor={theme.textMuted}
                    value={cost}
                    onChangeText={setCost}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* 等级要求 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>等级要求</Text>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <View style={styles.inputWrapper}>
                  <Text style={[styles.inputInner, { color: theme.textMuted }]}>最低等级</Text>
                  <TextInput
                    style={[styles.inputInner, { textAlign: 'right' }]}
                    placeholder="1"
                    placeholderTextColor={theme.textMuted}
                    value={minLevel}
                    onChangeText={setMinLevel}
                    keyboardType="number-pad"
                    maxLength={1}
                  />
                </View>
              </View>
              <View style={styles.halfInput}>
                <View style={styles.inputWrapper}>
                  <Text style={[styles.inputInner, { color: theme.textMuted }]}>最高等级</Text>
                  <TextInput
                    style={[styles.inputInner, { textAlign: 'right' }]}
                    placeholder="9"
                    placeholderTextColor={theme.textMuted}
                    value={maxLevel}
                    onChangeText={setMaxLevel}
                    keyboardType="number-pad"
                    maxLength={1}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* 提交按钮 */}
          <GradientButton
            title={loading ? '发布中...' : '发布约球'}
            onPress={handleSubmit}
            disabled={loading}
            style={styles.submitButton}
          />
        </ScrollView>

        {/* AI 润色结果弹窗 */}
        <Modal
          visible={!!polishResult}
          transparent
          animationType="fade"
          onRequestClose={handleCancelPolish}
        >
          <View style={styles.modalOverlay}>
            <GlassCard style={styles.polishModal}>
              <View style={styles.modalHeader}>
                <FontAwesome6 name="wand-magic-sparkles" size={20} color={theme.primary} />
                <Text style={styles.modalTitle}>AI 润色结果</Text>
                <TouchableOpacity onPress={handleCancelPolish}>
                  <FontAwesome6 name="xmark" size={16} color={theme.textMuted} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.polishContent}>
                <Text style={styles.polishLabel}>✨ 润色后：</Text>
                <Text style={styles.polishText}>{polishResult}</Text>
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={handleCancelPolish}
                >
                  <Text style={styles.cancelButtonText}>取消</Text>
                </TouchableOpacity>
                <GradientButton
                  title="替换原文"
                  onPress={handleConfirmPolish}
                  style={styles.confirmButton}
                />
              </View>
            </GlassCard>
          </View>
        </Modal>
      </DecorativeBackground>
    </Screen>
  );
}

import { Spacing } from '@/constants/theme';
