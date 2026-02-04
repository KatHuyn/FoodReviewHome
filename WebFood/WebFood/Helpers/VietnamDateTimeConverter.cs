using System.Text.Json;
using System.Text.Json.Serialization;

namespace WebFood.Helpers;

public class VietnamDateTimeConverter : JsonConverter<DateTime>
{
    private static readonly TimeZoneInfo VietnamTimeZone = TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");

    public override DateTime Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        return reader.GetDateTime();
    }

    public override void Write(Utf8JsonWriter writer, DateTime value, JsonSerializerOptions options)
    {
        // Convert UTC to Vietnam time (UTC+7)
        DateTime vietnamTime;
        if (value.Kind == DateTimeKind.Utc)
        {
            vietnamTime = TimeZoneInfo.ConvertTimeFromUtc(value, VietnamTimeZone);
        }
        else if (value.Kind == DateTimeKind.Local)
        {
            vietnamTime = TimeZoneInfo.ConvertTime(value, VietnamTimeZone);
        }
        else
        {
            // Assume UTC if unspecified
            vietnamTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(value, DateTimeKind.Utc), VietnamTimeZone);
        }
        
        writer.WriteStringValue(vietnamTime.ToString("yyyy-MM-ddTHH:mm:ss"));
    }
}

public class VietnamNullableDateTimeConverter : JsonConverter<DateTime?>
{
    private static readonly TimeZoneInfo VietnamTimeZone = TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");

    public override DateTime? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        if (reader.TokenType == JsonTokenType.Null)
            return null;
        return reader.GetDateTime();
    }

    public override void Write(Utf8JsonWriter writer, DateTime? value, JsonSerializerOptions options)
    {
        if (value == null)
        {
            writer.WriteNullValue();
            return;
        }

        DateTime vietnamTime;
        var dateValue = value.Value;
        
        if (dateValue.Kind == DateTimeKind.Utc)
        {
            vietnamTime = TimeZoneInfo.ConvertTimeFromUtc(dateValue, VietnamTimeZone);
        }
        else if (dateValue.Kind == DateTimeKind.Local)
        {
            vietnamTime = TimeZoneInfo.ConvertTime(dateValue, VietnamTimeZone);
        }
        else
        {
            vietnamTime = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(dateValue, DateTimeKind.Utc), VietnamTimeZone);
        }
        
        writer.WriteStringValue(vietnamTime.ToString("yyyy-MM-ddTHH:mm:ss"));
    }
}
