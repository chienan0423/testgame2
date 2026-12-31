# 家庭大亂鬥：1v1 格鬥賽 v7

## 這次更新重點
1. **統一 4 位角色為 3×2 純淨無文字圖檔裁切**：`data.js` 已將 `dede_sheet.png` 改回 `cols: 3, rows: 2`，4 位角色全部統一無留白裁切。
2. **細膩的 `idle` 呼吸待機動作**：改為「腳底固定、胸腔自然伸縮呼吸＋左右重心微移斜傾」，不再只是單純上下晃動。
3. **加入角色專屬招式語音系統**：
   - 出招（重擊／超必殺）時會自動觸發對應角色的中文語音台詞。
   - 若你在 `voices/` 資料夾放入錄好的音檔（如 `huopao_heavy.wav`、`huopao_super.wav`、`apei_heavy.wav`、`apei_super.wav`、`dede_heavy.wav`、`dede_super.wav`、`afan_heavy.wav`、`afan_super.wav`），程式會優先播放你的真實錄音！
   - 若尚未放入音檔，會自動使用瀏覽器內建語音（Web Speech API）搭配各角色專屬音高與語速念出招式台詞。
