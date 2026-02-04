using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using WebFood.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using WebFood.Helpers;
using WebFood.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Đăng ký các services vào container.

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.Converters.Add(new VietnamDateTimeConverter());
        options.JsonSerializerOptions.Converters.Add(new VietnamNullableDateTimeConverter());
    });

// Add SignalR
builder.Services.AddSignalR();

// Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS - Allow Angular frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Add DbContext with retry on transient failures
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<FoodDbContext>(options =>
    options.UseSqlServer(connectionString, sqlOptions =>
    {
        sqlOptions.EnableRetryOnFailure(
            maxRetryCount: 5,
            maxRetryDelay: TimeSpan.FromSeconds(10),
            errorNumbersToAdd: null);
    }));

// Register Services
builder.Services.AddScoped<WebFood.Services.IUserService, WebFood.Services.Implementations.UserService>();
builder.Services.AddScoped<WebFood.Services.IPostService, WebFood.Services.Implementations.PostService>();
builder.Services.AddScoped<WebFood.Services.ICategoryService, WebFood.Services.Implementations.CategoryService>();
builder.Services.AddScoped<WebFood.Services.ICommentService, WebFood.Services.Implementations.CommentService>();
builder.Services.AddScoped<WebFood.Services.IFavoriteService, WebFood.Services.Implementations.FavoriteService>();
builder.Services.AddScoped<WebFood.Services.IFollowService, WebFood.Services.Implementations.FollowService>();
builder.Services.AddScoped<WebFood.Services.ILikeService, WebFood.Services.Implementations.LikeService>();
builder.Services.AddScoped<WebFood.Services.INotificationService, WebFood.Services.Implementations.NotificationService>();
builder.Services.AddScoped<WebFood.Services.IRoleService, WebFood.Services.Implementations.RoleService>();
builder.Services.AddScoped<WebFood.Services.IAdminService, WebFood.Services.Implementations.AdminService>();
builder.Services.AddScoped<WebFood.Services.IMessageService, WebFood.Services.Implementations.MessageService>();
builder.Services.AddScoped<WebFood.Services.IAIChatService, WebFood.Services.Implementations.AIChatService>();
builder.Services.AddHttpClient<WebFood.Services.IAIChatService, WebFood.Services.Implementations.AIChatService>();

// JWT Authentication
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];
var jwtKey = builder.Configuration["Jwt:Key"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey ?? string.Empty))
    };
    
    // Configure JWT for SignalR
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
});

var app = builder.Build();

// Cấu hình HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enable CORS
app.UseCors("AllowAngular");

// Phục vụ file tĩnh (cho ảnh đã upload)
app.UseStaticFiles();

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<ChatHub>("/hubs/chat");

app.Run();

