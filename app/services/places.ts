import type { PlaceResult, UserLocation } from '../types';

// Mock places data organized by dish category/type
const MOCK_PLACES: Record<string, PlaceResult[]> = {
  'smoothie': [
    { id: '1', name: 'Jamba Juice', type: 'Juice Bar', rating: 4.2, distance: '0.5 mi', lat: 37.7749, lng: -122.4194 },
    { id: '2', name: 'Smoothie King', type: 'Juice Bar', rating: 4.0, distance: '1.2 mi', lat: 37.7849, lng: -122.4094 },
    { id: '3', name: 'Pressed Juicery', type: 'Juice Bar', rating: 4.5, distance: '0.8 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'salad': [
    { id: '4', name: 'Sweetgreen', type: 'Salad Bar', rating: 4.6, distance: '0.3 mi', lat: 37.7749, lng: -122.4194 },
    { id: '5', name: 'Chopt', type: 'Salad Bar', rating: 4.3, distance: '1.5 mi', lat: 37.7849, lng: -122.4094 },
    { id: '6', name: 'Tender Greens', type: 'Salad Bar', rating: 4.1, distance: '0.9 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'soup': [
    { id: '7', name: 'Panera Bread', type: 'Cafe', rating: 4.2, distance: '0.6 mi', lat: 37.7749, lng: -122.4194 },
    { id: '8', name: 'Pho 75', type: 'Vietnamese', rating: 4.4, distance: '1.1 mi', lat: 37.7849, lng: -122.4094 },
    { id: '9', name: 'Ramen Shop', type: 'Japanese', rating: 4.5, distance: '1.3 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'italian': [
    { id: '10', name: 'Olive Garden', type: 'Italian', rating: 4.0, distance: '2.1 mi', lat: 37.7749, lng: -122.4194 },
    { id: '11', name: 'Romano\'s Macaroni Grill', type: 'Italian', rating: 3.9, distance: '2.3 mi', lat: 37.7849, lng: -122.4094 },
    { id: '12', name: 'Local Trattoria', type: 'Italian', rating: 4.4, distance: '1.8 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'mexican': [
    { id: '13', name: 'Chipotle', type: 'Mexican', rating: 4.1, distance: '0.4 mi', lat: 37.7749, lng: -122.4194 },
    { id: '14', name: 'Taco Bell', type: 'Mexican', rating: 3.7, distance: '0.7 mi', lat: 37.7849, lng: -122.4094 },
    { id: '15', name: 'La Taqueria', type: 'Mexican', rating: 4.6, distance: '1.0 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'american': [
    { id: '16', name: 'Five Guys', type: 'Burger Joint', rating: 4.3, distance: '0.5 mi', lat: 37.7749, lng: -122.4194 },
    { id: '17', name: 'Shake Shack', type: 'Burger Joint', rating: 4.4, distance: '0.8 mi', lat: 37.7849, lng: -122.4094 },
    { id: '18', name: 'In-N-Out Burger', type: 'Burger Joint', rating: 4.7, distance: '1.2 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'asian': [
    { id: '19', name: 'Panda Express', type: 'Chinese', rating: 3.8, distance: '0.6 mi', lat: 37.7749, lng: -122.4194 },
    { id: '20', name: 'PF Chang\'s', type: 'Asian Fusion', rating: 4.2, distance: '1.4 mi', lat: 37.7849, lng: -122.4094 },
    { id: '21', name: 'Dim Sum House', type: 'Chinese', rating: 4.5, distance: '1.6 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'thai': [
    { id: '22', name: 'Thai Express', type: 'Thai', rating: 4.1, distance: '0.7 mi', lat: 37.7749, lng: -122.4194 },
    { id: '23', name: 'Siam Kitchen', type: 'Thai', rating: 4.3, distance: '1.1 mi', lat: 37.7849, lng: -122.4094 },
    { id: '24', name: 'Lotus of Siam', type: 'Thai', rating: 4.6, distance: '1.5 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'indian': [
    { id: '25', name: 'Indian Buffet House', type: 'Indian', rating: 4.0, distance: '1.0 mi', lat: 37.7749, lng: -122.4194 },
    { id: '26', name: 'Curry House', type: 'Indian', rating: 4.2, distance: '1.3 mi', lat: 37.7849, lng: -122.4094 },
    { id: '27', name: 'Masala Grill', type: 'Indian', rating: 4.4, distance: '1.7 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'japanese': [
    { id: '28', name: 'Sushi Zone', type: 'Sushi', rating: 4.3, distance: '0.5 mi', lat: 37.7749, lng: -122.4194 },
    { id: '29', name: 'Ramen Station', type: 'Japanese', rating: 4.5, distance: '0.9 mi', lat: 37.7849, lng: -122.4094 },
    { id: '30', name: 'Teriyaki Express', type: 'Japanese', rating: 4.1, distance: '1.2 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'dessert': [
    { id: '31', name: 'Ice Cream Shoppe', type: 'Ice Cream', rating: 4.5, distance: '0.3 mi', lat: 37.7749, lng: -122.4194 },
    { id: '32', name: 'Bakery Corner', type: 'Bakery', rating: 4.6, distance: '0.6 mi', lat: 37.7849, lng: -122.4094 },
    { id: '33', name: 'Donut House', type: 'Donut Shop', rating: 4.2, distance: '0.9 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'breakfast': [
    { id: '34', name: 'Diner 24/7', type: 'Diner', rating: 4.3, distance: '0.4 mi', lat: 37.7749, lng: -122.4194 },
    { id: '35', name: 'IHOP', type: 'Breakfast', rating: 4.0, distance: '0.8 mi', lat: 37.7849, lng: -122.4094 },
    { id: '36', name: 'Pancake House', type: 'Breakfast', rating: 4.4, distance: '1.1 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'snack': [
    { id: '37', name: '7-Eleven', type: 'Convenience Store', rating: 3.5, distance: '0.2 mi', lat: 37.7749, lng: -122.4194 },
    { id: '38', name: 'Whole Foods', type: 'Grocery Store', rating: 4.1, distance: '0.7 mi', lat: 37.7849, lng: -122.4094 },
    { id: '39', name: 'Trader Joe\'s', type: 'Grocery Store', rating: 4.3, distance: '1.0 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'comfort': [
    { id: '40', name: 'Comfort Kitchen', type: 'American', rating: 4.4, distance: '0.5 mi', lat: 37.7749, lng: -122.4194 },
    { id: '41', name: 'Home Style Cafe', type: 'Cafe', rating: 4.2, distance: '0.9 mi', lat: 37.7849, lng: -122.4094 },
    { id: '42', name: 'Cozy Corner', type: 'American', rating: 4.5, distance: '1.3 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'healthy': [
    { id: '43', name: 'True Food Kitchen', type: 'Healthy', rating: 4.5, distance: '1.1 mi', lat: 37.7749, lng: -122.4194 },
    { id: '44', name: 'Lyfe Kitchen', type: 'Healthy', rating: 4.3, distance: '1.4 mi', lat: 37.7849, lng: -122.4094 },
    { id: '45', name: 'Green Grill', type: 'Healthy', rating: 4.4, distance: '1.6 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'korean': [
    { id: '46', name: 'Korean BBQ House', type: 'Korean', rating: 4.4, distance: '1.2 mi', lat: 37.7749, lng: -122.4194 },
    { id: '47', name: 'Bibimbap Place', type: 'Korean', rating: 4.3, distance: '1.5 mi', lat: 37.7849, lng: -122.4094 },
    { id: '48', name: 'Korean Fried Chicken', type: 'Korean', rating: 4.5, distance: '1.8 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'vietnamese': [
    { id: '49', name: 'Pho Restaurant', type: 'Vietnamese', rating: 4.3, distance: '0.9 mi', lat: 37.7749, lng: -122.4194 },
    { id: '50', name: 'Banh Mi Shop', type: 'Vietnamese', rating: 4.4, distance: '1.1 mi', lat: 37.7849, lng: -122.4094 },
    { id: '51', name: 'Vietnamese Kitchen', type: 'Vietnamese', rating: 4.2, distance: '1.4 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'chinese': [
    { id: '52', name: 'Golden Dragon', type: 'Chinese', rating: 4.1, distance: '0.8 mi', lat: 37.7749, lng: -122.4194 },
    { id: '53', name: 'China Garden', type: 'Chinese', rating: 4.3, distance: '1.2 mi', lat: 37.7849, lng: -122.4094 },
    { id: '54', name: 'Szechuan Palace', type: 'Chinese', rating: 4.4, distance: '1.5 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'fruit': [
    { id: '55', name: 'Fresh Fruit Market', type: 'Market', rating: 4.6, distance: '0.5 mi', lat: 37.7749, lng: -122.4194 },
    { id: '56', name: 'Juice Bar Plus', type: 'Juice Bar', rating: 4.4, distance: '0.8 mi', lat: 37.7849, lng: -122.4094 },
    { id: '57', name: 'Fruit Stand', type: 'Market', rating: 4.3, distance: '1.1 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'light': [
    { id: '58', name: 'Light Bites Cafe', type: 'Cafe', rating: 4.2, distance: '0.6 mi', lat: 37.7749, lng: -122.4194 },
    { id: '59', name: 'Fresh & Light', type: 'Salad Bar', rating: 4.4, distance: '0.9 mi', lat: 37.7849, lng: -122.4094 },
    { id: '60', name: 'Light Kitchen', type: 'Healthy', rating: 4.3, distance: '1.2 mi', lat: 37.7649, lng: -122.4294 },
  ],
  'side': [
    { id: '61', name: 'Potato Corner', type: 'Fast Food', rating: 4.0, distance: '0.4 mi', lat: 37.7749, lng: -122.4194 },
    { id: '62', name: 'Side Dish Spot', type: 'American', rating: 4.2, distance: '0.7 mi', lat: 37.7849, lng: -122.4094 },
    { id: '63', name: 'Comfort Sides', type: 'American', rating: 4.3, distance: '1.0 mi', lat: 37.7649, lng: -122.4294 },
  ],
};

// Map dish categories to place type keys
const CATEGORY_TO_PLACE_TYPE: Record<string, string[]> = {
  'Breakfast': ['breakfast', 'american'],
  'Snack': ['snack', 'dessert'],
  'Italian': ['italian', 'american'],
  'Soup': ['soup', 'asian', 'comfort'],
  'Comfort': ['comfort', 'american'],
  'Side': ['side', 'american'],
  'Healthy': ['healthy', 'salad'],
  'Salad': ['salad', 'healthy'],
  'Dessert': ['dessert', 'snack'],
  'American': ['american', 'comfort'],
  'Indian': ['indian', 'asian'],
  'Mexican': ['mexican'],
  'Japanese': ['japanese', 'asian'],
  'Thai': ['thai', 'asian'],
  'Korean': ['korean', 'asian'],
  'Vietnamese': ['vietnamese', 'asian'],
  'Chinese': ['chinese', 'asian'],
  'Fruit': ['fruit', 'snack', 'healthy'],
  'Asian': ['asian', 'chinese', 'japanese'],
  'Light': ['light', 'healthy', 'salad'],
  'Juice Bar': ['smoothie', 'juice bar'],
};

class PlacesService {
  private getPlacesForCategory(category: string): PlaceResult[] {
    const placeTypes = CATEGORY_TO_PLACE_TYPE[category.toLowerCase()] || ['american', 'comfort'];
    let allPlaces: PlaceResult[] = [];

    for (const type of placeTypes) {
      const places = MOCK_PLACES[type] || MOCK_PLACES[type.toLowerCase()] || [];
      allPlaces = [...allPlaces, ...places];
    }

    // Shuffle and limit to 3-5 places
    const shuffled = this.shuffleArray(allPlaces);
    return shuffled.slice(0, 5);
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  async fetchPlaces(
    dishName: string,
    category: string,
    location: UserLocation
  ): Promise<PlaceResult[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));

    // In a real implementation, this would call a Places API
    // For now, return mock places based on category
    const places = this.getPlacesForCategory(category);

    // If no places found for category, try to find by keywords in dish name
    if (places.length === 0) {
      const dishLower = dishName.toLowerCase();
      for (const [type, typePlaces] of Object.entries(MOCK_PLACES)) {
        if (dishLower.includes(type)) {
          return typePlaces.slice(0, 5);
        }
      }
    }

    return places;
  }
}

export const placesService = new PlacesService();
