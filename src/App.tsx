import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster, toast } from "sonner";
import { useState } from "react";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 to-blue-50">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <h2 className="text-xl font-semibold text-green-700">🦁 Zoo Simulator</h2>
        <Authenticated>
          <SignOutButton />
        </Authenticated>
      </header>
      <main className="flex-1 p-4">
        <Content />
      </main>
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Authenticated>
        <ZooGame />
      </Authenticated>
      <Unauthenticated>
        <div className="text-center py-16">
          <h1 className="text-4xl font-bold text-green-700 mb-4">🦁 Welcome to Zoo Simulator</h1>
          <p className="text-xl text-gray-600 mb-8">Build and manage your own virtual zoo!</p>
          <div className="max-w-md mx-auto">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>
    </div>
  );
}

function ZooGame() {
  const stats = useQuery(api.zoo.getGameStats);
  const enclosures = useQuery(api.zoo.getEnclosures) || [];
  const animals = useQuery(api.zoo.getAnimals) || [];
  const visitors = useQuery(api.zoo.getVisitors) || [];
  const initializeGameStats = useMutation(api.zoo.initializeGameStats);
  
  const [selectedTab, setSelectedTab] = useState<"overview" | "enclosures" | "animals" | "visitors">("overview");

  // Initialize stats if they don't exist
  if (stats === null) {
    initializeGameStats({}).catch(console.error);
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="ml-4">Setting up your zoo...</p>
      </div>
    );
  }

  if (stats === undefined) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">${stats.money}</div>
            <div className="text-sm text-gray-500">Money</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.reputation}/100</div>
            <div className="text-sm text-gray-500">Reputation</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalVisitors}</div>
            <div className="text-sm text-gray-500">Total Visitors</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">Level {stats.level}</div>
            <div className="text-sm text-gray-500">Zoo Level</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="flex border-b">
          {[
            { id: "overview", label: "Overview", icon: "🏠" },
            { id: "enclosures", label: "Enclosures", icon: "🏞️" },
            { id: "animals", label: "Animals", icon: "🦁" },
            { id: "visitors", label: "Visitors", icon: "👥" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex-1 px-4 py-3 text-center font-medium transition-colors ${
                selectedTab === tab.id
                  ? "bg-green-50 text-green-700 border-b-2 border-green-500"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {selectedTab === "overview" && (
            <OverviewTab enclosures={enclosures} animals={animals} visitors={visitors} />
          )}
          {selectedTab === "enclosures" && <EnclosuresTab enclosures={enclosures} />}
          {selectedTab === "animals" && <AnimalsTab animals={animals} enclosures={enclosures} />}
          {selectedTab === "visitors" && <VisitorsTab visitors={visitors} />}
        </div>
      </div>
    </div>
  );
}

function OverviewTab({ enclosures, animals, visitors }: any) {
  const spawnVisitor = useMutation(api.zoo.spawnVisitor);

  const handleSpawnVisitor = async () => {
    try {
      await spawnVisitor({});
      toast.success("New visitor arrived!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="font-semibold text-green-700 mb-2">🏞️ Enclosures</h3>
          <p className="text-2xl font-bold">{enclosures.length}</p>
          <p className="text-sm text-gray-600">Total enclosures built</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-blue-700 mb-2">🦁 Animals</h3>
          <p className="text-2xl font-bold">{animals.length}</p>
          <p className="text-sm text-gray-600">Animals in your zoo</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <h3 className="font-semibold text-purple-700 mb-2">👥 Visitors</h3>
          <p className="text-2xl font-bold">{visitors.length}</p>
          <p className="text-sm text-gray-600">Current visitors</p>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleSpawnVisitor}
          className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          🎫 Attract New Visitor
        </button>
      </div>

      {animals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Recent Animal Activity</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {animals.slice(0, 4).map((animal: any) => (
              <div key={animal._id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium">{animal.name}</h4>
                  <span className="text-sm text-gray-500">{animal.species}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Health:</span>
                    <span className={`font-medium ${animal.health > 70 ? 'text-green-600' : animal.health > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {animal.health}/100
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Happiness:</span>
                    <span className={`font-medium ${animal.happiness > 70 ? 'text-green-600' : animal.happiness > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {animal.happiness}/100
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Hunger:</span>
                    <span className={`font-medium ${animal.hunger < 30 ? 'text-green-600' : animal.hunger < 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {animal.hunger}/100
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EnclosuresTab({ enclosures }: any) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newEnclosure, setNewEnclosure] = useState({
    name: "",
    type: "savanna",
    capacity: 5,
  });
  
  const createEnclosure = useMutation(api.zoo.createEnclosure);
  const cleanEnclosure = useMutation(api.zoo.cleanEnclosure);

  const handleCreateEnclosure = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createEnclosure(newEnclosure);
      setNewEnclosure({ name: "", type: "savanna", capacity: 5 });
      setShowCreateForm(false);
      toast.success("Enclosure built successfully!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleCleanEnclosure = async (enclosureId: any) => {
    try {
      await cleanEnclosure({ enclosureId });
      toast.success("Enclosure cleaned!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getEnclosureIcon = (type: string) => {
    switch (type) {
      case "savanna": return "🌾";
      case "forest": return "🌲";
      case "aquatic": return "🌊";
      case "arctic": return "❄️";
      default: return "🏞️";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Your Enclosures</h3>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          + Build New Enclosure ($500)
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-gray-50 rounded-lg p-4">
          <form onSubmit={handleCreateEnclosure} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Enclosure Name</label>
              <input
                type="text"
                value={newEnclosure.name}
                onChange={(e) => setNewEnclosure({ ...newEnclosure, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., Lion's Den"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Habitat Type</label>
              <select
                value={newEnclosure.type}
                onChange={(e) => setNewEnclosure({ ...newEnclosure, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="savanna">🌾 Savanna</option>
                <option value="forest">🌲 Forest</option>
                <option value="aquatic">🌊 Aquatic</option>
                <option value="arctic">❄️ Arctic</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Capacity</label>
              <input
                type="number"
                min="1"
                max="20"
                value={newEnclosure.capacity}
                onChange={(e) => setNewEnclosure({ ...newEnclosure, capacity: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Build Enclosure
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {enclosures.map((enclosure: any) => (
          <div key={enclosure._id} className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-semibold flex items-center gap-2">
                  {getEnclosureIcon(enclosure.type)}
                  {enclosure.name}
                </h4>
                <p className="text-sm text-gray-500 capitalize">{enclosure.type} habitat</p>
              </div>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                Capacity: {enclosure.capacity}
              </span>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span>Cleanliness:</span>
                <span className={`font-medium ${enclosure.cleanliness > 70 ? 'text-green-600' : enclosure.cleanliness > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {enclosure.cleanliness}/100
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Temperature:</span>
                <span className="font-medium">{enclosure.temperature}°C</span>
              </div>
            </div>

            <button
              onClick={() => handleCleanEnclosure(enclosure._id)}
              className="w-full bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              🧹 Clean Enclosure ($20)
            </button>
          </div>
        ))}
      </div>

      {enclosures.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No enclosures built yet. Build your first enclosure to start housing animals!</p>
        </div>
      )}
    </div>
  );
}

function AnimalsTab({ animals, enclosures }: any) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAnimal, setNewAnimal] = useState({
    name: "",
    species: "Lion",
    enclosureId: "" as any,
  });
  
  const addAnimal = useMutation(api.zoo.addAnimal);
  const feedAnimal = useMutation(api.zoo.feedAnimal);

  const handleAddAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addAnimal(newAnimal);
      setNewAnimal({ name: "", species: "Lion", enclosureId: "" });
      setShowAddForm(false);
      toast.success("Animal added to your zoo!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleFeedAnimal = async (animalId: any) => {
    try {
      await feedAnimal({ animalId });
      toast.success("Animal fed!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getAnimalIcon = (species: string) => {
    const icons: Record<string, string> = {
      "Lion": "🦁",
      "Tiger": "🐅",
      "Elephant": "🐘",
      "Giraffe": "🦒",
      "Zebra": "🦓",
      "Monkey": "🐒",
      "Penguin": "🐧",
      "Bear": "🐻",
      "Wolf": "🐺",
      "Panda": "🐼",
    };
    return icons[species] || "🐾";
  };

  const species = ["Lion", "Tiger", "Elephant", "Giraffe", "Zebra", "Monkey", "Penguin", "Bear", "Wolf", "Panda"];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Your Animals</h3>
        {enclosures.length > 0 && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            + Add New Animal ($200)
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-gray-50 rounded-lg p-4">
          <form onSubmit={handleAddAnimal} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Animal Name</label>
              <input
                type="text"
                value={newAnimal.name}
                onChange={(e) => setNewAnimal({ ...newAnimal, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., Simba"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Species</label>
              <select
                value={newAnimal.species}
                onChange={(e) => setNewAnimal({ ...newAnimal, species: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {species.map((s) => (
                  <option key={s} value={s}>
                    {getAnimalIcon(s)} {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Enclosure</label>
              <select
                value={newAnimal.enclosureId}
                onChange={(e) => setNewAnimal({ ...newAnimal, enclosureId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="">Select an enclosure</option>
                {enclosures.map((enclosure: any) => (
                  <option key={enclosure._id} value={enclosure._id}>
                    {enclosure.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Add Animal
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {animals.map((animal: any) => (
          <div key={animal._id} className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-semibold flex items-center gap-2">
                  {getAnimalIcon(animal.species)}
                  {animal.name}
                </h4>
                <p className="text-sm text-gray-500">{animal.species} • Age {animal.age}</p>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span>Health:</span>
                <span className={`font-medium ${animal.health > 70 ? 'text-green-600' : animal.health > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {animal.health}/100
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Happiness:</span>
                <span className={`font-medium ${animal.happiness > 70 ? 'text-green-600' : animal.happiness > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {animal.happiness}/100
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Hunger:</span>
                <span className={`font-medium ${animal.hunger < 30 ? 'text-green-600' : animal.hunger < 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {animal.hunger}/100
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Energy:</span>
                <span className={`font-medium ${animal.energy > 70 ? 'text-green-600' : animal.energy > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {animal.energy}/100
                </span>
              </div>
            </div>

            <button
              onClick={() => handleFeedAnimal(animal._id)}
              className="w-full bg-orange-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
            >
              🥩 Feed Animal ($10)
            </button>
          </div>
        ))}
      </div>

      {animals.length === 0 && enclosures.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>Build an enclosure first, then add animals to your zoo!</p>
        </div>
      )}

      {animals.length === 0 && enclosures.length > 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No animals yet. Add your first animal to start your zoo!</p>
        </div>
      )}
    </div>
  );
}

function VisitorsTab({ visitors }: any) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Current Visitors</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visitors.map((visitor: any) => (
          <div key={visitor._id} className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-semibold flex items-center gap-2">
                  👤 {visitor.name}
                </h4>
                <p className="text-sm text-gray-500">Ticket: ${visitor.ticketsSpent}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Satisfaction:</span>
                <span className={`font-medium ${visitor.satisfaction > 70 ? 'text-green-600' : visitor.satisfaction > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {visitor.satisfaction}/100
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {visitors.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No visitors currently in your zoo. Use the "Attract New Visitor" button in the Overview tab!</p>
        </div>
      )}
    </div>
  );
}
