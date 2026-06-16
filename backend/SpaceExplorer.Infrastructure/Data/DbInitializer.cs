using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using SpaceExplorer.Core.Entities;
using SpaceExplorer.Core.Interfaces;

namespace SpaceExplorer.Infrastructure.Data
{
    public static class DbInitializer
    {
        public static void SeedData(this IServiceProvider serviceProvider)
        {
            using (var serviceScope = serviceProvider.CreateScope())
            {
                var context = serviceScope.ServiceProvider.GetService<AppDbContext>();
                
                var passwordHasher = serviceScope.ServiceProvider.GetService<IPasswordHasher>();
                
                if (context == null || passwordHasher == null) return;

                context.Database.Migrate();

                if (context.Users.Any()) return;

                // SEEDS

                var testUser = new User
                {
                    Id = Guid.NewGuid(),
                    Email = "astronauta.test@nasa.com",
                    PasswordHash = passwordHasher.HashPassword("Password123!"), 
                    CreatedAt = DateTime.UtcNow
                };
                context.Users.Add(testUser);

                var tagMars = new Tag { Id = Guid.NewGuid(), Name = "Mars" };
                var tagRover = new Tag { Id = Guid.NewGuid(), Name = "Rover" };
                var tagNebula = new Tag { Id = Guid.NewGuid(), Name = "Nebula" };
                var tagJamesWebb = new Tag { Id = Guid.NewGuid(), Name = "JWST" };
                
                context.Tags.AddRange(tagMars, tagRover, tagNebula, tagJamesWebb);

                var media1 = new MediaItem
                {
                    Id = "nasa_apod_mars_2026",
                    Title = "Perseverance Rover in Jezero Crater",
                    Description = "A stunning high-resolution panoramic view of the Martian surface captured by the Mastcam-Z instrument.",
                    Url = "https://apod.nasa.gov/apod/image/2206/MarsPerseveranceJezeroCrater.jpg",
                    MediaType = "image",
                    AiEnrichedDescription = "The image reveals sedimentary rock layers, suggesting an ancient lake bed ideal for biosignature hunting.",
                    AiFunFact = "Jezero Crater was chosen because it was once flooded with water and was home to an ancient river delta."
                };

                var media2 = new MediaItem
                {
                    Id = "nasa_jwst_carina_nebula",
                    Title = "Cosmic Cliffs in the Carina Nebula",
                    Description = "This landscape of mountains and valleys speckled with glittering stars is actually the edge of a nearby, young, star-forming region.",
                    Url = "https://stsci-opo.org/STScI-01G7ETG60VZ0N2Y6AYB2H9A4V2.png",
                    MediaType = "image",
                    AiEnrichedDescription = "Captured in infrared light by the James Webb Space Telescope, this image reveals previously invisible areas of star birth.",
                    AiFunFact = "These dramatic 'cliffs' are actually the edge of a gigantic gaseous cavity carved by intense stellar radiation."
                };

                context.MediaItems.AddRange(media1, media2);

                context.MediaItemTags.AddRange(
                    new MediaItemTag { MediaItemId = media1.Id, TagId = tagMars.Id },
                    new MediaItemTag { MediaItemId = media1.Id, TagId = tagRover.Id },
                    new MediaItemTag { MediaItemId = media2.Id, TagId = tagNebula.Id },
                    new MediaItemTag { MediaItemId = media2.Id, TagId = tagJamesWebb.Id }
                );

                var collection1 = new Collection
                {
                    Id = Guid.NewGuid(),
                    UserId = testUser.Id,
                    Name = "Exploración de Marte",
                    Description = "Contenido multimedia enfocado en las misiones de los Rovers y descubrimientos geológicos en el planeta rojo.",
                    CreatedAt = DateTime.UtcNow
                };

                var collection2 = new Collection
                {
                    Id = Guid.NewGuid(),
                    UserId = testUser.Id,
                    Name = "Espacio Profundo (JWST)",
                    Description = "Imágenes espectaculares de nebulosas, galaxias lejanas y cúmulos estelares capturados en infrarrojo.",
                    CreatedAt = DateTime.UtcNow
                };

                context.Collections.AddRange(collection1, collection2);

                context.CollectionMedias.AddRange(
                    new CollectionMedia { CollectionId = collection1.Id, MediaItemId = media1.Id, AddedAt = DateTime.UtcNow },
                    new CollectionMedia { CollectionId = collection2.Id, MediaItemId = media2.Id, AddedAt = DateTime.UtcNow }
                );

                context.SaveChanges();
            }
        }
    }
}