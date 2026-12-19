# 接口 / 数据契约

统一返回结构：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

- `code`：0 表示成功，非 0 表示失败（具体错误码后续迭代定义）
- `message`：提示信息
- `data`：业务数据，失败时可为 null

说明：以下方法为本地数据访问层契约，渲染进程通过 preload/IPC 调用，非 HTTP 接口。

## 1. searchDestinations(keyword, lng?, lat?)

- 入参：keyword（关键词）、lng（经度，可选）、lat（纬度，可选）
- 出参 data：`{ list: [{ id, name, region, description, distanceKm? }] }`

## 2. getNearbyDestinations(lng, lat, radius)

- 入参：lng、lat、radius（半径 km）
- 出参 data：`{ list: [{ id, name, region, description, distanceKm }] }`

## 3. getNearbyAttractions(lng, lat, radius)

- 入参：lng、lat、radius
- 出参 data：`{ list: [{ id, name, category, rating, distanceKm, longitude, latitude }] }`

## 4. getDestinationById(id)

- 入参：id
- 出参 data：目的地完整对象

## 5. getAttractionsByDestination(destinationId)

- 入参：destinationId
- 出参 data：`{ list: [{ id, name, category, description, suggested_duration, best_season, ticket_info, open_hours, rating, sort_weight, longitude, latitude }] }`

## 6. getAttractionById(id)

- 入参：id
- 出参 data：景点完整对象

## 7. getBestTimeTips(destinationId)

- 入参：destinationId
- 出参 data：`{ list: [{ season_or_month, climate, crowd_level, risk_tip, avoid_tip }] }`

## 8. createItinerary(payload)

- 入参：`{ destinationId, originLng?, originLat?, date, holiday?, days, budgetTier, preference? }`
- 出参 data：`{ id, destinationId, travelDate, holidayTag, days, content, budgetTier, source }`

## 9. getReviews(targetType, targetId, sort?, period?)

- 入参：targetType（destination/attraction）、targetId、sort（可选）、period（可选）
- 出参 data：`{ list: [{ id, userNickname, rating, content, travelDate, periodTag, images, likeCount, source }] }`

## 10. getReviewSummary(targetType, targetId)

- 入参：targetType、targetId
- 出参 data：`{ averageRating, ratingDistribution, goodTags, badTips }`

## 11. createReview(payload)

- 入参：`{ targetType, targetId, rating, content, travelDate, periodTag, images? }`
- 出参 data：新建评价完整对象

## 12. addFavorite(payload) / removeFavorite(id) / getMyFavorites()

- addFavorite 入参：`{ targetType, targetId }`
- removeFavorite 入参：id（收藏记录 id）
- getMyFavorites 出参 data：`{ list: [{ targetType, targetId, createdAt }] }`
