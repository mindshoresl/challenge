using Microsoft.EntityFrameworkCore;
using SpaceExplorer.Core.Entities;
using SpaceExplorer.Infrastructure.Services;
using SpaceExplorer.Infrastructure.Data; 

namespace SpaceExplorer.Tests
{
    public class CollectionServiceTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()) 
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public async Task RemoveMediaFromCollectionAsync_WhenConnectionExists_ShouldRemoveAndReturnTrue()
        {
            using var context = GetInMemoryDbContext();
            var service = new CollectionService(context);

            var collectionId = Guid.NewGuid();
            var mediaId = "KSC-2012-3452";

            var mockCollection = new Collection
            {
                Id = collectionId,
                Name = "Nebulas de Orión",
                Description = "Fotografías de espectro profundo"
            };

            var mockLink = new CollectionMedia
            {
                CollectionId = collectionId,
                MediaItemId = mediaId
            };

            context.Collections.Add(mockCollection);
            context.CollectionMedias.Add(mockLink);
            await context.SaveChangesAsync();

            var result = await service.RemoveMediaFromCollectionAsync(collectionId, mediaId);

            Assert.True(result);
            
            var linkInDb = await context.CollectionMedias
                .FirstOrDefaultAsync(cm => cm.CollectionId == collectionId && cm.MediaItemId == mediaId);
            Assert.Null(linkInDb); 
        }

        [Fact]
        public async Task RemoveMediaFromCollectionAsync_WhenCollectionIdDoesNotExist_ShouldReturnFalse()
        {
            using var context = GetInMemoryDbContext();
            var service = new CollectionService(context);

            var invalidCollectionId = Guid.NewGuid();
            var anyMediaId = "APOD-2026-06-12";

            var result = await service.RemoveMediaFromCollectionAsync(invalidCollectionId, anyMediaId);

            Assert.False(result);
        }
    }
}