import { query, queryOne } from './db'
import type { CropPlanting, Crop, NotificationType, FarmerProfile } from './types'
import { getCropById } from './crops-data'

interface NotificationData {
  user_id: number
  type: NotificationType
  title: string
  message: string
  action_url?: string
  planting_id?: number
  priority: 'low' | 'medium' | 'high'
}

// Generate notifications for a specific planting
export async function generatePlantingNotifications(plantingId: number): Promise<void> {
  const planting = await queryOne<CropPlanting & { farmer_user_id: number }>(
    `SELECT cp.*, fp.user_id as farmer_user_id 
     FROM crop_plantings cp
     JOIN farmer_profiles fp ON cp.farmer_id = fp.id
     WHERE cp.id = ? AND cp.status = 'active'`,
    [plantingId]
  )

  if (!planting) return

  const crop = getCropById(planting.crop_id)
  if (!crop || !crop.farming_guide) return

  const notifications: NotificationData[] = []
  const now = new Date()
  const plantingDate = new Date(planting.planting_date)
  const daysSincePlanting = Math.floor((now.getTime() - plantingDate.getTime()) / (1000 * 60 * 60 * 24))

  // Get current stage info
  const currentStageGuide = crop.farming_guide.growthStages.find(s => s.stage === planting.current_stage)

  // Generate watering reminder based on water needs
  if (crop.water_needs === 'high') {
    // High water needs - remind daily
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'water_reminder',
      title: `Water your ${crop.name}`,
      message: `Your ${crop.name} in ${planting.field_name} requires daily watering. ${crop.farming_guide.wateringSchedule.method}`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'high',
    })
  } else if (crop.water_needs === 'medium' && daysSincePlanting % 2 === 0) {
    // Medium water needs - remind every 2 days
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'water_reminder',
      title: `Water your ${crop.name}`,
      message: `Time to water your ${crop.name} in ${planting.field_name}. ${crop.farming_guide.wateringSchedule.amount}`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'medium',
    })
  } else if (crop.water_needs === 'low' && daysSincePlanting % 4 === 0) {
    // Low water needs - remind every 4 days
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'water_reminder',
      title: `Check water for ${crop.name}`,
      message: `Your ${crop.name} in ${planting.field_name} may need watering. Check soil moisture.`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'low',
    })
  }

  // Generate fertilizer reminder (every 2 weeks during vegetative/flowering stages)
  if (['vegetative', 'flowering'].includes(planting.current_stage) && daysSincePlanting % 14 === 0) {
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'fertilizer_reminder',
      title: `Fertilize your ${crop.name}`,
      message: `Time to apply fertilizer: ${crop.farming_guide.fertilizerSchedule.type}`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'medium',
    })
  }

  // Generate pest check reminder (weekly)
  if (daysSincePlanting % 7 === 0 && daysSincePlanting > 0) {
    const commonPests = crop.farming_guide.pestControl.commonPests.slice(0, 3).join(', ')
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'pest_check',
      title: `Pest check for ${crop.name}`,
      message: `Check your ${crop.name} for signs of: ${commonPests}`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'medium',
    })
  }

  // Generate harvest countdown
  const expectedHarvest = new Date(planting.expected_harvest_date)
  const daysUntilHarvest = Math.floor((expectedHarvest.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (daysUntilHarvest === 14) {
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'harvest_countdown',
      title: `2 weeks until harvest!`,
      message: `Your ${crop.name} in ${planting.field_name} will be ready for harvest in about 2 weeks.`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'medium',
    })
  } else if (daysUntilHarvest === 7) {
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'harvest_countdown',
      title: `1 week until harvest!`,
      message: `Your ${crop.name} in ${planting.field_name} will be ready for harvest next week. Start preparing!`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'high',
    })
  } else if (daysUntilHarvest === 0) {
    notifications.push({
      user_id: planting.farmer_user_id,
      type: 'harvest_countdown',
      title: `Harvest day for ${crop.name}!`,
      message: `Your ${crop.name} in ${planting.field_name} is ready for harvest. ${currentStageGuide?.careInstructions[0] || 'Harvest carefully.'}`,
      action_url: `/crops/${plantingId}`,
      planting_id: plantingId,
      priority: 'high',
    })
  }

  // Insert notifications
  for (const notification of notifications) {
    // Check if similar notification already sent today
    const existing = await queryOne<{ id: number }>(
      `SELECT id FROM notifications 
       WHERE user_id = ? AND type = ? AND planting_id = ? 
       AND DATE(created_at) = CURDATE()`,
      [notification.user_id, notification.type, notification.planting_id]
    )

    if (!existing) {
      await query(
        `INSERT INTO notifications (user_id, type, title, message, action_url, priority, is_read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, FALSE, NOW())`,
        [
          notification.user_id,
          notification.type,
          notification.title,
          notification.message,
          notification.action_url,
          notification.priority,
        ]
      )
    }
  }
}

// Generate notifications for all active plantings of a user
export async function generateAllPlantingNotifications(userId: number): Promise<void> {
  const profile = await queryOne<FarmerProfile>(
    'SELECT * FROM farmer_profiles WHERE user_id = ?',
    [userId]
  )

  if (!profile) return

  const plantings = await query<{ id: number }[]>(
    `SELECT id FROM crop_plantings WHERE farmer_id = ? AND status = 'active'`,
    [profile.id]
  )

  for (const planting of plantings) {
    await generatePlantingNotifications(planting.id)
  }
}

// Generate stage change notification
export async function generateStageChangeNotification(
  plantingId: number,
  oldStage: string,
  newStage: string
): Promise<void> {
  const planting = await queryOne<CropPlanting & { farmer_user_id: number; crop_name: string }>(
    `SELECT cp.*, fp.user_id as farmer_user_id, c.name as crop_name
     FROM crop_plantings cp
     JOIN farmer_profiles fp ON cp.farmer_id = fp.id
     JOIN crops c ON cp.crop_id = c.id
     WHERE cp.id = ?`,
    [plantingId]
  )

  if (!planting) return

  const crop = getCropById(planting.crop_id)
  const newStageGuide = crop?.farming_guide?.growthStages.find(s => s.stage === newStage)

  await query(
    `INSERT INTO notifications (user_id, type, title, message, action_url, priority, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, FALSE, NOW())`,
    [
      planting.farmer_user_id,
      'stage_change',
      `${planting.crop_name} moved to ${newStageGuide?.name || newStage}`,
      newStageGuide?.description || `Your ${planting.crop_name} has progressed to the ${newStage} stage.`,
      `/crops/${plantingId}`,
      'medium',
    ]
  )
}
