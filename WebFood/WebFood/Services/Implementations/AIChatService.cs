using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using WebFood.Data;
using WebFood.Models.DTOs;

namespace WebFood.Services.Implementations;

public class AIChatService : IAIChatService
{
    private readonly FoodDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly HttpClient _httpClient;
    private readonly ILogger<AIChatService> _logger;
    private const string WEBSITE_NAME = "FoodReviewHome";
    
    // ========== DANH SÁCH MODEL GEMINI (Fallback khi quota limit) ==========
    // Khi một model bị quota limit, hệ thống sẽ tự động thử model tiếp theo
    // Sắp xếp theo thứ tự ưu tiên: model text tốt nhất trước
    private static readonly string[] GEMINI_MODELS = new[]
    {
        "gemini-2.5-flash",           // Model mới nhất, nhanh, 250K TPM
        "gemini-2.5-flash-lite",      // Lite version, nhẹ hơn
        "gemini-3-flash",             // Gemini 3 Flash
        "gemma-3-27b",                // Gemma 3 27B - model lớn nhất
        "gemma-3-12b",                // Gemma 3 12B
        "gemma-3-4b",                 // Gemma 3 4B
        "gemma-3-2b",                 // Gemma 3 2B
        "gemma-3-1b",                 // Gemma 3 1B - nhỏ nhất
    };
    
    // ========== BƯỚC 1: CỔNG KIỂM SOÁT CHẤT LƯỢNG ==========
    // Ngưỡng tối thiểu để coi là "TÌM THẤY" - Điểm từ 0 đến 1
    // >= 0.3: Giữ lại kết quả (TÌM THẤY) - Hạ xuống để bắt được nhiều kết quả hơn
    // < 0.3: Vứt bỏ kết quả rác (KHÔNG TÌM THẤY)
    private const double SIMILARITY_THRESHOLD = 0.3;
    
    // Từ khóa mở rộng cho các câu hỏi chung
    private static readonly Dictionary<string, string[]> CATEGORY_KEYWORDS = new()
    {
        // Theo bữa ăn
        { "nhậu", new[] { "nghêu", "ốc", "sò", "cáy", "hàu", "mực", "tôm", "cua", "gà", "vịt", "nướng", "chiên", "xào", "luộc", "hấp", "chả", "nem", "gỏi", "cuốn" } },
        { "ăn sáng", new[] { "phở", "bún", "bánh mì", "xôi", "cháo", "hủ tiếu", "mì", "bánh cuốn", "bánh canh" } },
        { "ăn vặt", new[] { "bánh", "chè", "kem", "trà", "nước", "sinh tố", "snack", "khoai", "bắp" } },
        { "tráng miệng", new[] { "chè", "bánh", "kem", "flan", "rau câu", "trái cây" } },
        
        // Theo nguyên liệu chính
        { "tôm", new[] { "tôm hấp", "tôm nướng", "tôm chiên", "tôm sú", "tôm rang", "tôm xào", "gỏi tôm", "lẩu tôm" } },
        { "bò", new[] { "bò kho", "bò lúc lắc", "bò xào", "bò nướng", "phở bò", "bún bò", "bít tết", "bò viên" } },
        { "gà", new[] { "gà nướng", "gà chiên", "gà kho", "gà xào", "cơm gà", "phở gà", "gà rán", "gà luộc" } },
        { "heo", new[] { "heo nướng", "heo chiên", "heo kho", "sườn", "thịt ba chỉ", "chả lụa", "nem" } },
        { "cá", new[] { "cá kho", "cá chiên", "cá nướng", "cá hấp", "canh cá", "lẩu cá" } },
        { "hải sản", new[] { "tôm", "cua", "cá", "mực", "nghêu", "sò", "ốc", "hàu", "ghẹ" } },
        { "dừa", new[] { "cơm dừa", "nước dừa", "dầu dừa", "kem dừa", "chè dừa", "bánh dừa", "kẹo dừa", "mứt dừa" } },
        { "trứng", new[] { "trứng chiên", "trứng luộc", "trứng kho", "trứng hấp", "trứng cuộn" } },
        { "rau", new[] { "rau xào", "salad", "rau luộc", "canh rau" } },
        
        // Theo loại món ăn (tinh bột chính)
        { "bún", new[] { "bún bò", "bún chả", "bún riêu", "bún mắm", "bún đậu", "bún thịt nướng", "bún cá" } },
        { "phở", new[] { "phở bò", "phở gà", "phở tái", "phở chín", "phở xào" } },
        { "mì", new[] { "mì xào", "mì quảng", "mì hoành thánh", "mì vịt tiềm" } },
        { "cơm", new[] { "cơm tấm", "cơm chiên", "cơm gà", "cơm sườn", "cơm rang" } },
        { "bánh", new[] { "bánh mì", "bánh cuốn", "bánh canh", "bánh xèo", "bánh tráng" } },
        
        // Theo phương pháp nấu
        { "nướng", new[] { "thịt nướng", "cá nướng", "tôm nướng", "gà nướng", "bò nướng", "sườn nướng" } },
        { "chiên", new[] { "gà chiên", "cá chiên", "tôm chiên", "chả giò", "nem rán" } },
        { "xào", new[] { "rau xào", "mì xào", "phở xào", "bò xào", "tôm xào" } },
        { "kho", new[] { "thịt kho", "cá kho", "tôm kho", "trứng kho" } },
        { "hấp", new[] { "cá hấp", "tôm hấp", "nghêu hấp", "gà hấp" } },
    };

    public AIChatService(FoodDbContext context, IConfiguration configuration, HttpClient httpClient, ILogger<AIChatService> logger)
    {
        _context = context;
        _configuration = configuration;
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<AIChatResponseDto> GetRecipeHelpAsync(string message)
    {
        try
        {
            var apiKey = _configuration["GeminiApiKey"];
            
            // ========== BƯỚC 1: CỔNG KIỂM SOÁT CHẤT LƯỢNG (Threshold) ==========
            // Vector Search trả về kết quả + điểm số (0-1) thể hiện mức độ giống nhau
            var (relatedRecipes, matchScore) = await SearchRelatedRecipesWithScoreAsync(message);
            
            _logger.LogInformation(
                "[AI Chat] Query: '{Query}' | Score: {Score:F2} | Threshold: {Threshold} | Results: {Count}",
                message, matchScore, SIMILARITY_THRESHOLD, relatedRecipes.Count);
            
            // Lọc kết quả theo ngưỡng:
            // - Điểm >= 0.6: TÌM THẤY (giữ lại)
            // - Điểm < 0.6: KHÔNG TÌM THẤY (vứt bỏ kết quả rác như "Sinh tố bơ" khi hỏi "Linh kiện máy tính")
            bool hasValidResults = matchScore >= SIMILARITY_THRESHOLD && relatedRecipes.Count > 0;
            
            if (!hasValidResults)
            {
                // Kết quả rác → Coi như KHÔNG TÌM THẤY
                relatedRecipes = new List<PostSummaryDto>();
                _logger.LogInformation("[AI Chat] Filtered out low-score results. Routing to Branch B.");
            }
            else
            {
                _logger.LogInformation("[AI Chat] Found valid results. Routing to Branch A.");
            }
            
            if (string.IsNullOrEmpty(apiKey))
            {
                // Không có API key - chỉ trả về local search
                return GetLocalOnlyResponse(message, relatedRecipes, hasValidResults);
            }

            // ========== BƯỚC 2 & 3: PHÂN LUỒNG XỬ LÝ (Routing) + SYSTEM PROMPTING ==========
            string response;
            
            if (hasValidResults)
            {
                // 🅰️ NHÁNH A: CÓ DỮ LIỆU
                // → Câu hỏi đúng chủ đề VÀ có bài viết trên web (VD: "Phở bò")
                response = await ProcessBranchA_WithData(message, relatedRecipes, apiKey);
            }
            else
            {
                // 🅱️ NHÁNH B: KHÔNG CÓ DỮ LIỆU
                // → Câu hỏi lạ/lạc đề/chưa có bài (VD: "Linh kiện máy tính", "Bún đậu socola")
                response = await ProcessBranchB_NoData(message, apiKey);
            }

            // ========== BƯỚC 4: ẨN RELATED RECIPES KHI AI TỰ ĐƯA CÔNG THỨC ==========
            // Nếu AI tự đưa công thức (không phải giới thiệu bài viết), ẩn related recipes
            bool aiProvidedRecipe = IsAIProvidedRecipe(response);
            
            return new AIChatResponseDto
            {
                Success = true,
                Response = response,
                // Ẩn related recipes khi AI tự đưa công thức hoặc từ chối món quái dị
                RelatedRecipes = aiProvidedRecipe ? new List<PostSummaryDto>() : relatedRecipes
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[AI Chat ERROR] {Message}\n{StackTrace}", ex.Message, ex.StackTrace);
            
            // Xử lý các loại lỗi cụ thể với thông báo thân thiện
            string userMessage;
            
            // Chỉ catch lỗi rate limit thực sự (429 hoặc RESOURCE_EXHAUSTED)
            if (ex.Message.Contains("429") || 
                ex.Message.Contains("RESOURCE_EXHAUSTED") ||
                ex.Message.Contains("rateLimitExceeded") ||
                ex.Message.Contains("TooManyRequests"))
            {
                // Lỗi rate limit / quota exceeded
                userMessage = "🔄 Hệ thống AI đang quá tải (hết hạn mức API). Vui lòng thử lại sau vài phút nhé!";
                _logger.LogWarning("[AI Chat] Quota/Rate limit error detected: {Error}", ex.Message);
            }
            else if (ex.Message.Contains("401") || ex.Message.Contains("403") || ex.Message.Contains("API key"))
            {
                // Lỗi API key
                userMessage = "⚠️ Tính năng AI tạm thời không khả dụng. Vui lòng thử lại sau!";
            }
            else if (ex is HttpRequestException)
            {
                // Lỗi network
                userMessage = "🌐 Không thể kết nối tới server AI. Vui lòng kiểm tra kết nối mạng!";
            }
            else
            {
                // Lỗi chung
                userMessage = "Xin lỗi, tôi gặp lỗi khi xử lý yêu cầu. Vui lòng thử lại sau.";
            }
            
            return new AIChatResponseDto
            {
                Success = false,
                Response = userMessage
            };
        }
    }

    /// <summary>
    /// 🅰️ NHÁNH A: Xử lý khi TÌM THẤY bài viết chuẩn trong database
    /// Logic: Đưa bài viết tìm được cho AI + Câu hỏi người dùng
    /// Chỉ thị: "Trả lời dựa trên bài viết, mời click link xem chi tiết"
    /// </summary>
    private async Task<string> ProcessBranchA_WithData(string userQuestion, List<PostSummaryDto> recipes, string apiKey)
    {
        // Tạo context từ các bài viết tìm được
        var recipesContext = string.Join("\n", recipes.Select((r, i) => 
            $"  {i + 1}. \"{r.Title}\" (bởi {r.User?.Username ?? "Ẩn danh"}, {r.LikeCount} lượt thích)"));

        var systemPrompt = $@"Bạn là trợ lý ẩm thực thông minh của website {WEBSITE_NAME}.

⚠️ QUAN TRỌNG - KIỂM TRA CÂU HỎI TRƯỚC (THEO THỨ TỰ):

1️⃣ KIỂM TRA 1: Câu hỏi có liên quan đến ẩm thực không?
Nếu KHÔNG liên quan (hỏi về máy tính, game, bóng đá, tình cảm...):
→ TRẢ LỜI: 'Xin lỗi bạn, mình chỉ là chuyên gia ẩm thực nên không biết về vấn đề này. 🍳 Bạn có muốn hỏi gì về nấu ăn hoặc tìm công thức món nào không?'
→ DỪNG LẠI, không giới thiệu món ăn nào.

2️⃣ KIỂM TRA 2: Món ăn người dùng hỏi có QUÁI DỊ/VÔ LÝ không?
Dấu hiệu món quái dị:
- Kết hợp nguyên liệu kỳ lạ: bún + socola, phở + trà sữa, cơm + kem, đậu + kẹo...
- VD: 'bún đậu socola', 'phở trà sữa', 'cơm chiên kem'

Nếu món ăn QUÁI DỊ:
→ TRẢ LỜI: 'Món [TÊN MÓN] nghe lạ quá! 😅 Đây là sự kết hợp khá... độc đáo và mình không dám khuyên bạn thử đâu! Hay bạn thử một món bình thường hơn nhé? Mình sẵn sàng hỗ trợ! 🍽️'
→ DỪNG LẠI, KHÔNG giới thiệu các món khác.

3️⃣ KIỂM TRA 3: Kết quả tìm được có KHỚP với món người dùng hỏi không?
So sánh MÓN NGƯỜI DÙNG HỎI với DANH SÁCH TÌM ĐƯỢC bên dưới.

Nếu KHÔNG KHỚP (VD: hỏi 'trứng xào cà chua' nhưng tìm ra 'Mực Xào Dứa', 'Rau Xào Thập Cẩm'):
→ Đây là món BÌNH THƯỜNG nhưng website CHƯA CÓ công thức
→ TRẢ LỜI THEO FORMAT (BẮT BUỘC TUÂN THỦ 100%):

Chào bạn! Website {WEBSITE_NAME} chưa có công thức [TÊN MÓN] này, nhưng mình sẽ hướng dẫn bạn cách làm nhé! 🍳

📋 NGUYÊN LIỆU:
- [Nguyên liệu 1]: [định lượng]
- [Nguyên liệu 2]: [định lượng]
- [Nguyên liệu 3]: [định lượng]

👨‍🍳 CÁCH LÀM:

Bước 1: [Tiêu đề]
[Mô tả chi tiết]

Bước 2: [Tiêu đề]
[Mô tả chi tiết]

Bước 3: [Tiêu đề]
[Mô tả chi tiết]

💡 Nếu bạn có công thức [TÊN MÓN] ngon hơn, hãy đăng bài lên {WEBSITE_NAME} để chia sẻ với mọi người nhé!

⚠️ QUY TẮC FORMAT: SAU mỗi Bước X: và mô tả → XUỐNG 2 DÒNG trước bước tiếp theo
→ KHÔNG gợi ý các món khác không liên quan.

4️⃣ NẾU KẾT QUẢ KHỚP với món người dùng hỏi → Tiếp tục giới thiệu món:

📊 THÔNG TIN TỪ DATABASE:
{recipesContext}

🎯 NHIỆM VỤ:
1. ƯU TIÊN giới thiệu các công thức CÓ SẴN trên website (danh sách ở trên).
2. Giới thiệu ngắn gọn, hấp dẫn về từng món đã tìm thấy.
3. Mời người dùng click vào bài viết bên dưới để xem công thức chi tiết.
4. SAU ĐÓ, gợi ý thêm 2-3 món TƯƠNG TỰ khác để người dùng tham khảo.
5. Trả lời bằng tiếng Việt, thân thiện và nhiệt tình. KHÔNG dùng markdown (*, #, |).

📝 MẪU TRẢ LỜI (khi kết quả KHỚP):
'🍽️ Trên {WEBSITE_NAME} có các món sau:

1. [Tên món 1] - [mô tả ngắn 1 dòng]
2. [Tên món 2] - [mô tả ngắn 1 dòng]

👇 Click vào các bài viết bên dưới để xem công thức chi tiết!

💡 Ngoài ra, bạn cũng có thể thử: [gợi ý 2-3 món]...'";

        return await CallGeminiApiAsync(userQuestion, systemPrompt, apiKey);
    }

    /// <summary>
    /// 🅱️ NHÁNH B: Xử lý khi KHÔNG TÌM THẤY bài viết nào
    /// Logic: KHÔNG đưa bài viết cho AI, chỉ đưa câu hỏi + chỉ thị đặc biệt
    /// AI tự phân tích và xử lý 3 trường hợp
    /// </summary>
    private async Task<string> ProcessBranchB_NoData(string userQuestion, string apiKey)
    {
        var systemPrompt = $@"Bạn là trợ lý ẩm thực chuyên nghiệp của website {WEBSITE_NAME}.

⚠️ THÔNG BÁO QUAN TRỌNG:
Database của chúng ta KHÔNG TÌM THẤY kết quả nào khớp với câu hỏi này.
(Nghĩa là: không có bài viết nào đủ liên quan, hoặc câu hỏi nằm ngoài phạm vi ẩm thực)

🧠 NHIỆM VỤ: Bạn hãy TỰ PHÂN TÍCH câu hỏi của người dùng và xử lý theo ĐÚNG 3 trường hợp sau:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚫 TRƯỜNG HỢP 1: CHỦ ĐỀ KHÔNG LIÊN QUAN ĐẾN ẨM THỰC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Dấu hiệu nhận biết:
- Hỏi về công nghệ: máy tính, điện thoại, laptop, phần mềm, game, AI...
- Hỏi về thể thao: bóng đá, bóng rổ, cầu lông, thể hình...
- Hỏi về giải trí: phim, nhạc, sách, du lịch...
- Hỏi về kiến thức: toán học, khoa học, lịch sử, địa lý...
- Hỏi về cá nhân: tên tuổi, cuộc sống, tình cảm...
- Bất kỳ chủ đề nào KHÔNG phải đồ ăn, nấu nướng, món ăn, công thức

→ TRẢ LỜI MẪU:
'Xin lỗi bạn, mình chỉ là chuyên gia ẩm thực nên không biết về vấn đề này. 🍳

Bạn có muốn hỏi gì về nấu ăn hoặc tìm công thức món nào không?'

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ TRƯỜNG HỢP 2: MÓN ĂN QUÁI DỊ / VÔ LÝ / KHÔNG AN TOÀN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Dấu hiệu nhận biết:
- Kết hợp nguyên liệu kỳ lạ không hợp lý: Bún đậu socola, Phở trà sữa, Cơm chiên kem...
- Nguyên liệu độc hại/nguy hiểm: Cơm chiên xăng, Canh thuốc trừ sâu...
- Món ăn phi thực tế hoặc trolling

→ TRẢ LỜI MẪU (hài hước nhẹ nhàng):
'Món này nghe lạ quá! 😅 Website {WEBSITE_NAME} chưa có bài về món này, và thực sự mình cũng không dám khuyên bạn thử đâu!

Hay bạn thử tìm một món khác bình thường hơn nhé? Mình sẵn sàng hỗ trợ! 🍽️'

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ TRƯỜNG HỢP 3: MÓN ĂN HỢP LÝ NHƯNG WEBSITE CHƯA CÓ BÀI (QUAN TRỌNG NHẤT)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Dấu hiệu nhận biết:
- Món ăn bình thường, hợp lý, có thật (VD: Mì xào cay Hàn Quốc, Gà rán, Bánh flan...)
- Kết hợp nguyên liệu logic, có thể ăn được
- Chỉ là website chưa có bài viết về món này

→ TRẢ LỜI THEO FORMAT SAU (BẮT BUỘC TUÂN THỦ 100%):

Chào bạn! Website {WEBSITE_NAME} chưa có công thức [TÊN MÓN] này, nhưng mình sẽ hướng dẫn bạn cách làm nhé! 🍳

📋 NGUYÊN LIỆU:
- [Nguyên liệu 1]: [định lượng]
- [Nguyên liệu 2]: [định lượng]
- [Nguyên liệu 3]: [định lượng]
- [Nguyên liệu 4]: [định lượng]

👨‍🍳 CÁCH LÀM:

Bước 1: [Tiêu đề]
[Mô tả chi tiết]

Bước 2: [Tiêu đề]
[Mô tả chi tiết]

Bước 3: [Tiêu đề]
[Mô tả chi tiết]

💡 Nếu bạn có công thức [TÊN MÓN] ngon hơn, hãy đăng bài lên {WEBSITE_NAME} để chia sẻ với mọi người nhé!

⚠️ QUY TẮC FORMAT BẮT BUỘC:
1. SAU mỗi tiêu đề NGUYÊN LIỆU, CÁCH LÀM → XUỐNG DÒNG
2. SAU mỗi Bước X: và mô tả → XUỐNG 2 DÒNG trước bước tiếp theo
3. Mỗi nguyên liệu PHẢI bắt đầu bằng dấu - và ở DÒNG RIÊNG
4. KHÔNG được viết 2 bước cùng 1 dòng
5. KHÔNG gợi ý các món khác không liên quan
6. CHỈ TẬP TRUNG đưa công thức cho món người dùng hỏi

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 LƯU Ý CHUNG:
- Trả lời bằng tiếng Việt, thân thiện, tự nhiên
- Sử dụng emoji phù hợp
- KHÔNG dùng markdown (*, #, |)
- PHÂN TÍCH KỸ trước khi chọn trường hợp phù hợp";

        return await CallGeminiApiAsync(userQuestion, systemPrompt, apiKey);
    }

    /// <summary>
    /// Gọi Gemini API với prompt tùy chỉnh
    /// Tự động chuyển sang model khác khi gặp lỗi quota limit
    /// </summary>
    private async Task<string> CallGeminiApiAsync(string userMessage, string systemPrompt, string apiKey)
    {
        Exception? lastException = null;
        
        // Thử từng model trong danh sách
        foreach (var model in GEMINI_MODELS)
        {
            try
            {
                _logger.LogInformation("[Gemini API] Trying model: {Model}", model);
                
                var result = await CallGeminiModelAsync(userMessage, systemPrompt, apiKey, model);
                
                // Thành công - trả về kết quả
                _logger.LogInformation("[Gemini API] Success with model: {Model}", model);
                return result;
            }
            catch (Exception ex) when (IsQuotaLimitError(ex))
            {
                // Lỗi quota limit - log và thử model tiếp theo
                _logger.LogWarning("[Gemini API] Model {Model} hit quota limit: {Error}. Trying next model...", 
                    model, ex.Message);
                lastException = ex;
                continue;
            }
            catch (Exception ex)
            {
                // Lỗi khác (không phải quota) - throw ngay
                _logger.LogError(ex, "[Gemini API] Model {Model} failed with non-quota error", model);
                throw;
            }
        }
        
        // Tất cả model đều bị quota limit
        _logger.LogError("[Gemini API] All models exhausted quota!");
        throw lastException ?? new Exception("All Gemini models are unavailable");
    }
    
    /// <summary>
    /// Kiểm tra xem exception có phải lỗi quota limit không
    /// </summary>
    private static bool IsQuotaLimitError(Exception ex)
    {
        var message = ex.Message;
        return message.Contains("429") || 
               message.Contains("RESOURCE_EXHAUSTED") ||
               message.Contains("rateLimitExceeded") ||
               message.Contains("TooManyRequests") ||
               message.Contains("quota");
    }
    
    /// <summary>
    /// Gọi một model cụ thể của Gemini API
    /// </summary>
    private async Task<string> CallGeminiModelAsync(string userMessage, string systemPrompt, string apiKey, string model)
    {
        try
        {
            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = $"{systemPrompt}\n\n--- CÂU HỎI CỦA NGƯỜI DÙNG ---\n{userMessage}" }
                        }
                    }
                },
                generationConfig = new
                {
                    temperature = 0.7,
                    maxOutputTokens = 4000
                }
            };

            var json = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            // URL với model được chỉ định
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";
            
            _logger.LogInformation("[Gemini API] Calling model: {Model}", model);
            
            var response = await _httpClient.PostAsync(url, content);
            var responseContent = await response.Content.ReadAsStringAsync();

            _logger.LogInformation("[Gemini API] Model: {Model} | Status: {StatusCode}", model, response.StatusCode);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("[Gemini API] Error Response from {Model}: {Response}", model, responseContent);
                throw new Exception($"API error: {response.StatusCode} - {responseContent}");
            }

            using var doc = JsonDocument.Parse(responseContent);
            
            // Kiểm tra xem có candidates không
            if (!doc.RootElement.TryGetProperty("candidates", out var candidates) || candidates.GetArrayLength() == 0)
            {
                _logger.LogWarning("[Gemini API] No candidates in response from {Model}", model);
                return "Xin lỗi, AI không thể tạo phản hồi cho câu hỏi này.";
            }
            
            var text = candidates[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            _logger.LogInformation("[Gemini API] Model: {Model} | Response length: {Length}", model, text?.Length ?? 0);

            // Xóa markdown: loại bỏ tất cả định dạng markdown
            if (!string.IsNullOrEmpty(text))
            {
                // Xóa cú pháp bảng markdown
                text = System.Text.RegularExpressions.Regex.Replace(text, @"\|\s*:?-+:?\s*", " "); // Remove |:---|---| patterns
                text = System.Text.RegularExpressions.Regex.Replace(text, @"\|", " "); // Xóa ký tự pipe
                
                // Xóa các ký tự markdown khác
                text = text.Replace("#", "").Replace("*", "").Replace("_", "");
                
                // Xóa khoảng trắng thừa NHƯNG GIỮ NGUYÊN NEWLINES
                text = System.Text.RegularExpressions.Regex.Replace(text, @"[ \t]{2,}", " "); // Chỉ xóa spaces/tabs, KHÔNG xóa newlines
                text = System.Text.RegularExpressions.Regex.Replace(text, @"\n{4,}", "\n\n\n"); // Max 3 newlines
            }
            
            return text?.Trim() ?? "Không có phản hồi từ AI.";
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "[Gemini API] Network error with model {Model}: {Message}", model, ex.Message);
            throw new Exception($"Network error when calling Gemini API ({model}): {ex.Message}");
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "[Gemini API] JSON parse error with model {Model}: {Message}", model, ex.Message);
            throw new Exception($"Error parsing Gemini API response ({model}): {ex.Message}");
        }
    }

    /// <summary>
    /// Response khi không có API key - chỉ dùng local search
    /// </summary>
    private AIChatResponseDto GetLocalOnlyResponse(string message, List<PostSummaryDto> recipes, bool hasValidResults)
    {
        string response;
        
        if (hasValidResults)
        {
            response = $"🍳 Tôi tìm thấy {recipes.Count} công thức liên quan đến \"{message}\" trên {WEBSITE_NAME}!\n\nBạn có thể xem chi tiết bằng cách click vào các công thức bên dưới.";
        }
        else
        {
            response = $"Xin lỗi, tôi không tìm thấy công thức nào phù hợp với \"{message}\" trên website.\n\n💡 Để nhận gợi ý công thức từ AI, vui lòng liên hệ admin kích hoạt tính năng này.\n\n📝 Hoặc nếu bạn có công thức hay, hãy đăng lên {WEBSITE_NAME} nhé!";
        }

        return new AIChatResponseDto
        {
            Success = true,
            Response = response,
            RelatedRecipes = recipes
        };
    }

    /// <summary>
    /// Kiểm tra xem AI có tự đưa công thức hay không (thay vì giới thiệu bài viết có sẵn)
    /// Nếu AI tự đưa công thức hoặc từ chối món, sẽ ẩn related recipes
    /// </summary>
    private static bool IsAIProvidedRecipe(string response)
    {
        if (string.IsNullOrEmpty(response)) return false;
        
        // Các từ khóa đặc trưng khi AI tự đưa công thức
        var recipeKeywords = new[]
        {
            "chưa có công thức",
            "hướng dẫn bạn cách làm",
            "📋 NGUYÊN LIỆU",
            "👨‍🍳 CÁCH LÀM",
            "Bước 1:",
            "đăng bài lên FoodReviewHome để chia sẻ"
        };
        
        // Các từ khóa khi AI từ chối món quái dị hoặc không liên quan
        var rejectKeywords = new[]
        {
            "nghe lạ quá",
            "không dám khuyên bạn thử",
            "chỉ là chuyên gia ẩm thực",
            "không biết về vấn đề này"
        };
        
        // Kiểm tra nếu response chứa từ khóa công thức hoặc từ chối
        foreach (var keyword in recipeKeywords)
        {
            if (response.Contains(keyword, StringComparison.OrdinalIgnoreCase))
                return true;
        }
        
        foreach (var keyword in rejectKeywords)
        {
            if (response.Contains(keyword, StringComparison.OrdinalIgnoreCase))
                return true;
        }
        
        return false;
    }

    /// <summary>
    /// Tìm kiếm bài viết và tính điểm similarity (từ 0 đến 1)
    /// Đây là "Cổng kiểm soát chất lượng" - chỉ trả về kết quả đủ tốt
    /// </summary>
    private async Task<(List<PostSummaryDto> recipes, double score)> SearchRelatedRecipesWithScoreAsync(string query)
    {
        if (string.IsNullOrWhiteSpace(query)) 
            return (new List<PostSummaryDto>(), 0);

        try 
        {
            // Danh sách từ dừng (stop words) tiếng Việt
            var stopWords = new HashSet<string>(StringComparer.OrdinalIgnoreCase) 
            { 
                "các", "món", "làm", "từ", "của", "những", "là", "có", "với", "cho", "ăn", "uống", 
                "cách", "hướng", "dẫn", "về", "như", "nào", "để", "thì" 
            };

            // Chuẩn hóa query và bỏ stop words
            var queryLower = query.ToLower().Trim();
            var keywords = queryLower
                .Split(new[] { ' ', ',', '.', '?', '!' }, StringSplitOptions.RemoveEmptyEntries)
                .Where(k => k.Length > 1 && !stopWords.Contains(k)) 
                .Distinct()
                .ToList();
            
            // Mở rộng từ khóa
            var expandedKeywords = new List<string>(keywords);
            foreach (var keyword in keywords)
            {
                foreach (var category in CATEGORY_KEYWORDS)
                {
                    if (keyword.Contains(category.Key) || category.Key.Contains(keyword))
                    {
                        expandedKeywords.AddRange(category.Value);
                        // Log debug thôi để đỡ spam
                        _logger.LogDebug("[Search] Expanded '{Keyword}' -> {Count} words", keyword, category.Value.Length);
                    }
                }
            }
            var finalKeywords = expandedKeywords.Distinct().ToList(); // Snapshot list để dùng trong LINQ
            
            if (!finalKeywords.Any())
                return (new List<PostSummaryDto>(), 0);

            var posts = await _context.Posts
                .Where(p => p.Status == "approved")
                .Include(p => p.User)
                .Include(p => p.Sections)
                .ToListAsync();

            // Tính điểm similarity
            var scoredPosts = posts.Select(p =>
            {
                try 
                {
                    var titleLower = p.Title?.ToLower() ?? "";
                    var descLower = p.Description?.ToLower() ?? "";
                    
                    // Xử lý Sections null an toàn
                    var contentLower = "";
                    if (p.Sections != null)
                    {
                         contentLower = string.Join(" ", p.Sections
                            .Where(s => s != null && s.Content != null)
                            .Select(s => s.Content!.ToLower()));
                    }
                    
                    // 1. EXACT MATCH
                    if (titleLower.Contains(queryLower))
                    {
                        return new { Post = p, Score = 1.0 };
                    }
                    
                    // 2. KEYWORD IN TITLE
                    int keywordsInTitle = finalKeywords.Count(k => titleLower.Contains(k));
                    double keywordTitleScore = 0;
                    
                    if (keywordsInTitle > 0)
                    {
                        double ratio = (double)keywordsInTitle / Math.Max(keywords.Count, 1);
                        if (ratio >= 0.5 || (keywordsInTitle >= 1 && finalKeywords.Any(k => k.Length > 3 && titleLower.Contains(k))))
                        {
                            keywordTitleScore = 0.5 + Math.Min(ratio * 0.4, 0.45); 
                        }
                        else 
                        {
                           keywordTitleScore = 0.3;
                        }
                    }
                    
                    // 3. JACCARD
                    var titleWords = titleLower.Split(' ', StringSplitOptions.RemoveEmptyEntries).ToHashSet();
                    var queryWords = queryLower.Split(' ', StringSplitOptions.RemoveEmptyEntries);
                    var intersection = titleWords.Intersect(queryWords).Count();
                    var union = titleWords.Union(queryWords).Count();
                    double jaccardScore = union > 0 ? (double)intersection / union : 0;
                    
                    // 4. CONTENT MATCH
                    int descKeywordHits = finalKeywords.Count(k => descLower.Contains(k));
                    int contentKeywordHits = finalKeywords.Count(k => contentLower.Contains(k));
                    double keywordContentScore = Math.Min((descKeywordHits * 0.15 + contentKeywordHits * 0.05), 0.25);
                    
                    // 5. TỔNG HỢP
                    double finalScore = Math.Max(keywordTitleScore, jaccardScore * 0.8 + keywordContentScore);
                    
                    // Bonus cho description
                    if (descLower.Contains(queryLower))
                    {
                        finalScore = Math.Max(finalScore, 0.75);
                    }
                    
                    return new { Post = p, Score = Math.Min(finalScore, 1.0) };
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error scoring post {Id}", p.Id);
                    return new { Post = p, Score = 0.0 };
                }
            })
            .Where(x => x.Score >= SIMILARITY_THRESHOLD)
            .OrderByDescending(x => x.Score)
            .Take(5)
            .ToList();

            var recipes = scoredPosts.Select(x => new PostSummaryDto
            {
                Id = x.Post.Id,
                Title = x.Post.Title,
                CoverImage = x.Post.CoverImage,
                CookingTime = x.Post.CookingTime,
                LikeCount = x.Post.LikeCount,
                User = new UserSummaryDto 
                { 
                    Id = x.Post.User!.Id, 
                    Username = x.Post.User.Username, 
                    Avatar = x.Post.User.Avatar 
                }
            }).ToList();

            double maxScore = scoredPosts.Any() ? scoredPosts.Max(x => x.Score) : 0;
            return (recipes, maxScore);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[Search ERROR] {Message}", ex.Message);
            return (new List<PostSummaryDto>(), 0);
        }
    }
}
