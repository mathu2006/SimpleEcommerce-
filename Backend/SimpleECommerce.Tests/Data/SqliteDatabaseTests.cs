using SimpleECommerce.Tests.Data;

namespace SimpleECommerce.Tests.Data;

public class SqliteDatabaseTests
{
    [Fact]
    public void Database_CanBeCreated()
    {
        using var database = new SqliteTestDatabase();

        Assert.NotNull(database.Context);
        Assert.True(database.Context.Database.CanConnect());
    }
}
