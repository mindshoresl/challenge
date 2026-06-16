using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SpaceExplorer.Core.Interfaces;
using SpaceExplorer.Infrastructure.Data;
using SpaceExplorer.Infrastructure.Services;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;


DotNetEnv.Env.Load("../.env");
var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddEnvironmentVariables();

builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter(policyName: "FixedWindowPolicy", fixedOptions =>
    {
        fixedOptions.PermitLimit = 30;
        fixedOptions.Window = TimeSpan.FromMinutes(1);
        fixedOptions.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        fixedOptions.QueueLimit = 2;
    });

    options.OnRejected = async (context, token) =>
    {
        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        context.HttpContext.Response.ContentType = "application/json";
        
        var errorResponse = new 
        { 
            message = "Demasiadas solicitudes al sector de control de misión. Por favor, espera un minuto antes de reintentar.",
            retryAfter = "60 seconds"
        };
        
        await context.HttpContext.Response.WriteAsJsonAsync(errorResponse, token);
    };
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("ViteFrontendPolicy", policy =>
        {
            policy.WithOrigins(
                        "http://localhost",
                        "http://localhost:5173"
                )
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
});

// Add services to the container.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));

builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddHttpClient<INasaService, NasaService>();
builder.Services.AddHttpClient<IAiService, AiService>();
builder.Services.AddScoped<ICollectionService, CollectionService>();

builder.Services.AddHttpClient<INasaService, NasaService>();
builder.Services.AddHttpClient<IAiService, AiService>();

var secret = builder.Configuration["JwtSettings:Secret"] ?? "SuperSecretKeySpaceExplorer2026MindShoreChallenge!!";
var key = Encoding.ASCII.GetBytes(secret);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = false,
        ValidateAudience = false,
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseHttpsRedirection();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
if (!app.Environment.IsProduction())
{
    app.UseHttpsRedirection();
}

app.UseHttpsRedirection();
app.UseRouting();

app.UseCors("ViteFrontendPolicy");

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
