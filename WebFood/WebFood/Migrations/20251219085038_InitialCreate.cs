using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WebFood.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IconUrl = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    Slug = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ParentCategoryId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Categories_Categories_ParentCategoryId",
                        column: x => x.ParentCategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Roles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Roles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Tags",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Slug = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    UsageCount = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tags", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Username = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Bio = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    Avatar = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    IsBlocked = table.Column<bool>(type: "bit", nullable: false),
                    BlockReason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    FollowerCount = table.Column<int>(type: "int", nullable: false),
                    FollowingCount = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    RoleId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Users_Roles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "Roles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "Follows",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FollowerId = table.Column<int>(type: "int", nullable: false),
                    FollowingId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Follows", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Follows_Users_FollowerId",
                        column: x => x.FollowerId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Follows_Users_FollowingId",
                        column: x => x.FollowingId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Notifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Type = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Content = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    TargetId = table.Column<int>(type: "int", nullable: true),
                    ActorId = table.Column<int>(type: "int", nullable: true),
                    IsRead = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Notifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Notifications_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Posts",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CoverImage = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    Difficulty = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    CookingTime = table.Column<int>(type: "int", nullable: true),
                    Servings = table.Column<int>(type: "int", nullable: true),
                    ViewCount = table.Column<int>(type: "int", nullable: false),
                    LikeCount = table.Column<int>(type: "int", nullable: false),
                    CommentCount = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    CategoryId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Posts", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Posts_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_Posts_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Comments",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Content = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PostId = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Comments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Comments_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Comments_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Favorites",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    PostId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Favorites", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Favorites_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Favorites_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Likes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    PostId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Likes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Likes_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Likes_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "PostSections",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Content = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ImageUrl = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    ImageCaption = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Order = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PostId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PostSections", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PostSections_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PostTags",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PostId = table.Column<int>(type: "int", nullable: false),
                    TagId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PostTags", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PostTags_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PostTags_Tags_TagId",
                        column: x => x.TagId,
                        principalTable: "Tags",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Categories_ParentCategoryId",
                table: "Categories",
                column: "ParentCategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Comments_PostId",
                table: "Comments",
                column: "PostId");

            migrationBuilder.CreateIndex(
                name: "IX_Comments_UserId",
                table: "Comments",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Favorites_PostId",
                table: "Favorites",
                column: "PostId");

            migrationBuilder.CreateIndex(
                name: "IX_Favorites_UserId_PostId",
                table: "Favorites",
                columns: new[] { "UserId", "PostId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Follows_FollowerId_FollowingId",
                table: "Follows",
                columns: new[] { "FollowerId", "FollowingId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Follows_FollowingId",
                table: "Follows",
                column: "FollowingId");

            migrationBuilder.CreateIndex(
                name: "IX_Likes_PostId",
                table: "Likes",
                column: "PostId");

            migrationBuilder.CreateIndex(
                name: "IX_Likes_UserId_PostId",
                table: "Likes",
                columns: new[] { "UserId", "PostId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_UserId",
                table: "Notifications",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Posts_CategoryId",
                table: "Posts",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Posts_UserId",
                table: "Posts",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_PostSections_PostId",
                table: "PostSections",
                column: "PostId");

            migrationBuilder.CreateIndex(
                name: "IX_PostTags_PostId_TagId",
                table: "PostTags",
                columns: new[] { "PostId", "TagId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PostTags_TagId",
                table: "PostTags",
                column: "TagId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_RoleId",
                table: "Users",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_Username",
                table: "Users",
                column: "Username",
                unique: true);

            // ============================================
            // STORED PROCEDURES
            // ============================================

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_UpdateFollowerCount
                    @UserId INT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    UPDATE Users 
                    SET FollowerCount = (SELECT COUNT(*) FROM Follows WHERE FollowingId = @UserId)
                    WHERE Id = @UserId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_UpdateFollowingCount
                    @UserId INT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    UPDATE Users 
                    SET FollowingCount = (SELECT COUNT(*) FROM Follows WHERE FollowerId = @UserId)
                    WHERE Id = @UserId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_UpdatePostLikeCount
                    @PostId INT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    UPDATE Posts 
                    SET LikeCount = (SELECT COUNT(*) FROM Likes WHERE PostId = @PostId)
                    WHERE Id = @PostId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_UpdatePostCommentCount
                    @PostId INT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    UPDATE Posts 
                    SET CommentCount = (SELECT COUNT(*) FROM Comments WHERE PostId = @PostId)
                    WHERE Id = @PostId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_UpdateTagUsageCount
                    @TagId INT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    UPDATE Tags 
                    SET UsageCount = (SELECT COUNT(*) FROM PostTags WHERE TagId = @TagId)
                    WHERE Id = @TagId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_CreateNotification
                    @UserId INT,
                    @Type NVARCHAR(50),
                    @Content NVARCHAR(500),
                    @TargetId INT = NULL,
                    @ActorId INT = NULL
                AS
                BEGIN
                    SET NOCOUNT ON;
                    INSERT INTO Notifications (UserId, Type, Content, TargetId, ActorId, IsRead, CreatedAt)
                    VALUES (@UserId, @Type, @Content, @TargetId, @ActorId, 0, GETUTCDATE());
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER PROCEDURE sp_IncrementViewCount
                    @PostId INT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    UPDATE Posts SET ViewCount = ViewCount + 1 WHERE Id = @PostId;
                END
            ");

            // ============================================
            // FUNCTIONS
            // ============================================

            migrationBuilder.Sql(@"
                CREATE OR ALTER FUNCTION fn_IsFollowing(@FollowerId INT, @FollowingId INT)
                RETURNS BIT
                AS
                BEGIN
                    DECLARE @Result BIT = 0;
                    IF EXISTS (SELECT 1 FROM Follows WHERE FollowerId = @FollowerId AND FollowingId = @FollowingId)
                        SET @Result = 1;
                    RETURN @Result;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER FUNCTION fn_IsLiked(@UserId INT, @PostId INT)
                RETURNS BIT
                AS
                BEGIN
                    DECLARE @Result BIT = 0;
                    IF EXISTS (SELECT 1 FROM Likes WHERE UserId = @UserId AND PostId = @PostId)
                        SET @Result = 1;
                    RETURN @Result;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER FUNCTION fn_IsFavorited(@UserId INT, @PostId INT)
                RETURNS BIT
                AS
                BEGIN
                    DECLARE @Result BIT = 0;
                    IF EXISTS (SELECT 1 FROM Favorites WHERE UserId = @UserId AND PostId = @PostId)
                        SET @Result = 1;
                    RETURN @Result;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER FUNCTION fn_GetFollowerCount(@UserId INT)
                RETURNS INT
                AS
                BEGIN
                    RETURN (SELECT COUNT(*) FROM Follows WHERE FollowingId = @UserId);
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER FUNCTION fn_GetFollowingCount(@UserId INT)
                RETURNS INT
                AS
                BEGIN
                    RETURN (SELECT COUNT(*) FROM Follows WHERE FollowerId = @UserId);
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER FUNCTION fn_GetMutualFollowCount(@UserId INT)
                RETURNS INT
                AS
                BEGIN
                    RETURN (
                        SELECT COUNT(*) 
                        FROM Follows f1 
                        INNER JOIN Follows f2 ON f1.FollowingId = f2.FollowerId AND f1.FollowerId = f2.FollowingId
                        WHERE f1.FollowerId = @UserId
                    );
                END
            ");

            // ============================================
            // TRIGGERS
            // ============================================

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Follow_Insert
                ON Follows
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE u
                    SET u.FollowerCount = u.FollowerCount + 1
                    FROM Users u
                    INNER JOIN inserted i ON u.Id = i.FollowingId;

                    UPDATE u
                    SET u.FollowingCount = u.FollowingCount + 1
                    FROM Users u
                    INNER JOIN inserted i ON u.Id = i.FollowerId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Follow_Delete
                ON Follows
                AFTER DELETE
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE u
                    SET u.FollowerCount = CASE WHEN u.FollowerCount > 0 THEN u.FollowerCount - 1 ELSE 0 END
                    FROM Users u
                    INNER JOIN deleted d ON u.Id = d.FollowingId;

                    UPDATE u
                    SET u.FollowingCount = CASE WHEN u.FollowingCount > 0 THEN u.FollowingCount - 1 ELSE 0 END
                    FROM Users u
                    INNER JOIN deleted d ON u.Id = d.FollowerId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Like_Insert
                ON Likes
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE p
                    SET p.LikeCount = p.LikeCount + 1
                    FROM Posts p
                    INNER JOIN inserted i ON p.Id = i.PostId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Like_Delete
                ON Likes
                AFTER DELETE
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE p
                    SET p.LikeCount = CASE WHEN p.LikeCount > 0 THEN p.LikeCount - 1 ELSE 0 END
                    FROM Posts p
                    INNER JOIN deleted d ON p.Id = d.PostId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Comment_Insert
                ON Comments
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE p
                    SET p.CommentCount = p.CommentCount + 1
                    FROM Posts p
                    INNER JOIN inserted i ON p.Id = i.PostId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Comment_Delete
                ON Comments
                AFTER DELETE
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE p
                    SET p.CommentCount = CASE WHEN p.CommentCount > 0 THEN p.CommentCount - 1 ELSE 0 END
                    FROM Posts p
                    INNER JOIN deleted d ON p.Id = d.PostId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_PostTag_Insert
                ON PostTags
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE t
                    SET t.UsageCount = t.UsageCount + 1
                    FROM Tags t
                    INNER JOIN inserted i ON t.Id = i.TagId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_PostTag_Delete
                ON PostTags
                AFTER DELETE
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    UPDATE t
                    SET t.UsageCount = CASE WHEN t.UsageCount > 0 THEN t.UsageCount - 1 ELSE 0 END
                    FROM Tags t
                    INNER JOIN deleted d ON t.Id = d.TagId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Follow_Notification
                ON Follows
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    INSERT INTO Notifications (UserId, Type, Content, TargetId, ActorId, IsRead, CreatedAt)
                    SELECT 
                        i.FollowingId,
                        'follow',
                        CONCAT((SELECT Username FROM Users WHERE Id = i.FollowerId), N' đã theo dõi bạn'),
                        i.FollowerId,
                        i.FollowerId,
                        0,
                        GETUTCDATE()
                    FROM inserted i;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Like_Notification
                ON Likes
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    INSERT INTO Notifications (UserId, Type, Content, TargetId, ActorId, IsRead, CreatedAt)
                    SELECT 
                        p.UserId,
                        'like',
                        CONCAT((SELECT Username FROM Users WHERE Id = i.UserId), N' đã thích bài viết của bạn'),
                        i.PostId,
                        i.UserId,
                        0,
                        GETUTCDATE()
                    FROM inserted i
                    INNER JOIN Posts p ON p.Id = i.PostId
                    WHERE p.UserId != i.UserId;
                END
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER TRIGGER trg_Comment_Notification
                ON Comments
                AFTER INSERT
                AS
                BEGIN
                    SET NOCOUNT ON;
                    
                    INSERT INTO Notifications (UserId, Type, Content, TargetId, ActorId, IsRead, CreatedAt)
                    SELECT 
                        p.UserId,
                        'comment',
                        CONCAT((SELECT Username FROM Users WHERE Id = i.UserId), N' đã bình luận bài viết của bạn'),
                        i.PostId,
                        i.UserId,
                        0,
                        GETUTCDATE()
                    FROM inserted i
                    INNER JOIN Posts p ON p.Id = i.PostId
                    WHERE p.UserId != i.UserId;
                END
            ");

            // ============================================
            // VIEWS
            // ============================================

            migrationBuilder.Sql(@"
                CREATE OR ALTER VIEW vw_PopularPosts
                AS
                SELECT 
                    p.Id,
                    p.Title,
                    p.Description,
                    p.CoverImage,
                    p.ViewCount,
                    p.LikeCount,
                    p.CommentCount,
                    p.CreatedAt,
                    u.Id AS UserId,
                    u.Username,
                    u.Avatar AS UserAvatar,
                    c.Id AS CategoryId,
                    c.Name AS CategoryName,
                    (p.ViewCount + p.LikeCount * 5 + p.CommentCount * 3) AS PopularityScore
                FROM Posts p
                LEFT JOIN Users u ON p.UserId = u.Id
                LEFT JOIN Categories c ON p.CategoryId = c.Id
                WHERE p.Status = 'approved'
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER VIEW vw_UserStats
                AS
                SELECT 
                    u.Id,
                    u.Username,
                    u.Email,
                    u.Avatar,
                    u.Bio,
                    u.FollowerCount,
                    u.FollowingCount,
                    u.CreatedAt,
                    (SELECT COUNT(*) FROM Posts WHERE UserId = u.Id AND Status = 'approved') AS PostCount,
                    (SELECT ISNULL(SUM(LikeCount), 0) FROM Posts WHERE UserId = u.Id) AS TotalLikes,
                    (SELECT ISNULL(SUM(ViewCount), 0) FROM Posts WHERE UserId = u.Id) AS TotalViews
                FROM Users u
                WHERE u.IsBlocked = 0
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER VIEW vw_PopularTags
                AS
                SELECT 
                    t.Id,
                    t.Name,
                    t.Slug,
                    t.UsageCount,
                    (SELECT COUNT(*) FROM PostTags pt 
                     INNER JOIN Posts p ON pt.PostId = p.Id 
                     WHERE pt.TagId = t.Id AND p.Status = 'approved') AS ActivePostCount
                FROM Tags t
            ");

            migrationBuilder.Sql(@"
                CREATE OR ALTER VIEW vw_UserFeed
                AS
                SELECT 
                    f.FollowerId AS UserId,
                    p.Id AS PostId,
                    p.Title,
                    p.Description,
                    p.CoverImage,
                    p.ViewCount,
                    p.LikeCount,
                    p.CommentCount,
                    p.CreatedAt,
                    u.Id AS AuthorId,
                    u.Username AS AuthorName,
                    u.Avatar AS AuthorAvatar
                FROM Follows f
                INNER JOIN Posts p ON p.UserId = f.FollowingId
                INNER JOIN Users u ON u.Id = p.UserId
                WHERE p.Status = 'approved'
            ");

            // ============================================
            // INDEXES
            // ============================================

            migrationBuilder.Sql(@"
                IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Posts_Status_CreatedAt')
                    CREATE INDEX IX_Posts_Status_CreatedAt ON Posts(Status, CreatedAt DESC);
            ");

            migrationBuilder.Sql(@"
                IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Posts_UserId_Status')
                    CREATE INDEX IX_Posts_UserId_Status ON Posts(UserId, Status);
            ");

            migrationBuilder.Sql(@"
                IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Follows_FollowerId')
                    CREATE INDEX IX_Follows_FollowerId ON Follows(FollowerId);
            ");

            migrationBuilder.Sql(@"
                IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Follows_FollowingId')
                    CREATE INDEX IX_Follows_FollowingId ON Follows(FollowingId);
            ");

            migrationBuilder.Sql(@"
                IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Notifications_UserId_IsRead')
                    CREATE INDEX IX_Notifications_UserId_IsRead ON Notifications(UserId, IsRead);
            ");

            // ============================================
            // SEED DEFAULT ROLES
            // ============================================

            migrationBuilder.Sql(@"
                IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = 'Admin')
                    INSERT INTO Roles (Name, Description, CreatedAt) VALUES ('Admin', N'Quản trị viên hệ thống', GETUTCDATE());
                
                IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = 'User')
                    INSERT INTO Roles (Name, Description, CreatedAt) VALUES ('User', N'Người dùng thông thường', GETUTCDATE());
                
                IF NOT EXISTS (SELECT 1 FROM Roles WHERE Name = 'Moderator')
                    INSERT INTO Roles (Name, Description, CreatedAt) VALUES ('Moderator', N'Kiểm duyệt viên', GETUTCDATE());
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Drop Views
            migrationBuilder.Sql("DROP VIEW IF EXISTS vw_UserFeed");
            migrationBuilder.Sql("DROP VIEW IF EXISTS vw_PopularTags");
            migrationBuilder.Sql("DROP VIEW IF EXISTS vw_UserStats");
            migrationBuilder.Sql("DROP VIEW IF EXISTS vw_PopularPosts");

            // Drop Triggers
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Comment_Notification");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Like_Notification");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Follow_Notification");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_PostTag_Delete");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_PostTag_Insert");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Comment_Delete");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Comment_Insert");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Like_Delete");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Like_Insert");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Follow_Delete");
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS trg_Follow_Insert");

            // Drop Functions
            migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_GetMutualFollowCount");
            migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_GetFollowingCount");
            migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_GetFollowerCount");
            migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_IsFavorited");
            migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_IsLiked");
            migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_IsFollowing");

            // Drop Stored Procedures
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_IncrementViewCount");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_CreateNotification");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_UpdateTagUsageCount");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_UpdatePostCommentCount");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_UpdatePostLikeCount");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_UpdateFollowingCount");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_UpdateFollowerCount");

            migrationBuilder.DropTable(
                name: "Comments");

            migrationBuilder.DropTable(
                name: "Favorites");

            migrationBuilder.DropTable(
                name: "Follows");

            migrationBuilder.DropTable(
                name: "Likes");

            migrationBuilder.DropTable(
                name: "Notifications");

            migrationBuilder.DropTable(
                name: "PostSections");

            migrationBuilder.DropTable(
                name: "PostTags");

            migrationBuilder.DropTable(
                name: "Posts");

            migrationBuilder.DropTable(
                name: "Tags");

            migrationBuilder.DropTable(
                name: "Categories");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Roles");
        }
    }
}
