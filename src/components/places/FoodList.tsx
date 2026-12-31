'use client'

import { ChevronRight, Navigation, UtensilsCrossed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCuisine, formatDistance } from '@/lib/places'
import { openMapsApp } from '@/lib/mapDirections'
import type { HalalFoodData, DistanceUnit } from '@/types/places.types'

interface FoodListProps {
  foods: HalalFoodData[]
  distanceUnit: DistanceUnit
  onFoodClick: (food: HalalFoodData) => void
}

function foodAddress(food: HalalFoodData) {
  return [food.address.street, food.address.city, food.address.state].filter(Boolean).join(', ')
}


export function FoodList({ foods, distanceUnit, onFoodClick }: FoodListProps) {
  if (foods.length === 0) {
    return (
      <div className="rounded-grouped border border-border-subtle bg-surface-grouped px-5 py-8 text-center" role="status">
        <UtensilsCrossed className="mx-auto size-6 text-text-tertiary" aria-hidden="true" />
        <p className="mt-3 font-medium text-text-primary">No halal food found nearby</p>
        <p className="type-body-secondary mt-1 text-text-secondary">Try a larger search radius or another location.</p>
      </div>
    )
  }

  return (
    <ul className="overflow-hidden rounded-grouped border border-border-subtle bg-surface-primary" aria-label="Nearby halal food">
      {foods.map((food) => {
        const address = foodAddress(food)
        const category = formatCuisine(food.cuisine) || 'Food'
        return (
          <li key={food.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch border-b border-border-subtle last:border-b-0">
            <button
              type="button"
              onClick={() => onFoodClick(food)}
              aria-label={`View details for ${food.name}`}
              className="group flex min-h-20 min-w-0 items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-grouped focus-visible:z-10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/35"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-grouped text-primary">
                <UtensilsCrossed className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm font-semibold text-text-primary">{food.name}</span>
                <span className="type-caption mt-0.5 block text-text-secondary">
                  {category} · {formatDistance(food.distanceKm, distanceUnit)}
                </span>
                {address && <span className="type-caption mt-0.5 line-clamp-2 text-text-tertiary">{address}</span>}
              </span>
              <ChevronRight className="size-4 shrink-0 text-text-tertiary transition-transform [@media(hover:hover)]:group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </button>
            <div className="flex items-center border-l border-border-subtle px-2">
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="size-11"
                aria-label={`Directions to ${food.name}`}
                onClick={() => openMapsApp(food.lat, food.lng, food.name)}
              >
                <Navigation className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
