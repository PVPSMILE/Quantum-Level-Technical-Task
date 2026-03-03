// Pipelines extracted from the current Retool app export.

const getOfferOptions = `[
  {
    "$project": {
      "_id": 0,
      "label": "$name",
      "value": "$offerId"
    }
  },
  {
    "$sort": {
      "label": 1
    }
  }
]`;

const getCountryOptions = `[
  {
    "$group": {
      "_id": "$country"
    }
  },
  {
    "$match": {
      "_id": { "$ne": null }
    }
  },
  {
    "$project": {
      "_id": 0,
      "label": "$_id",
      "value": "$_id"
    }
  },
  {
    "$sort": {
      "value": 1
    }
  }
]`;

const getOfferPerformance = `[
  {
    "$match": {
      "createdAt": {
        "$gte": { "$date": {{ dateRangeFilter.value.start }} },
        "$lte": { "$date": {{ dateRangeFilter.value.end }} }
      }
    }
  },
  {
    "$match": {
      "offerId": {
        "$in": {{ offerFilter.value != null ? [offerFilter.value] : getOfferOptions.data.map(x => x.value) }}
      },
      "country": {
        "$in": {{ countryFilter.value != null ? [countryFilter.value] : getCountryOptions.data.map(x => x.value) }}
      }
    }
  },
  {
    "$group": {
      "_id": "$offerId",
      "leads_total": { "$sum": 1 },
      "approved": {
        "$sum": {
          "$cond": [
            { "$eq": ["$status", "approved"] },
            1,
            0
          ]
        }
      },
      "rejected": {
        "$sum": {
          "$cond": [
            { "$eq": ["$status", "rejected"] },
            1,
            0
          ]
        }
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "offerId": "$_id",
      "leads_total": 1,
      "approved": 1,
      "rejected": 1,
      "approval_rate": {
        "$cond": [
          { "$eq": ["$leads_total", 0] },
          0,
          { "$divide": ["$approved", "$leads_total"] }
        ]
      }
    }
  },
  {
    "$sort": {
      "approved": -1
    }
  }
]`;

const getAffiliateRoi = `[
  {
    "$match": {
      "createdAt": {
        "$gte": { "$date": {{ dateRangeFilter.value.start }} },
        "$lte": { "$date": {{ dateRangeFilter.value.end }} }
      },
      "status": "approved"
    }
  },
  {
    "$match": {
      "offerId": {
        "$in": {{
          offerPerformanceTable.selectedSourceRow?.offerId != null
            ? [offerPerformanceTable.selectedSourceRow.offerId]
            : (offerFilter.value != null ? [offerFilter.value] : getOfferOptions.data.map(x => x.value))
        }}
      },
      "country": {
        "$in": {{ countryFilter.value != null ? [countryFilter.value] : getCountryOptions.data.map(x => x.value) }}
      }
    }
  },
  {
    "$lookup": {
      "from": "payments",
      "localField": "_id",
      "foreignField": "leadId",
      "as": "payments"
    }
  },
  {
    "$addFields": {
      "lead_payout": { "$sum": "$payments.amount" }
    }
  },
  {
    "$group": {
      "_id": "$affiliateId",
      "approved": { "$sum": 1 },
      "sum_payout": { "$sum": "$lead_payout" },
      "avg_payout": { "$avg": "$lead_payout" }
    }
  },
  {
    "$project": {
      "_id": 0,
      "affiliateId": "$_id",
      "approved": 1,
      "sum_payout": { "$round": ["$sum_payout", 2] },
      "avg_payout": { "$round": ["$avg_payout", 2] }
    }
  },
  {
    "$sort": {
      "sum_payout": -1
    }
  }
]`;

const getAnomalyCheck = `[
  {
    "$match": {
      "createdAt": {
        "$gte": { "$date": "{{ dateRangeFilter.value.start }}" },
        "$lte": { "$date": "{{ dateRangeFilter.value.end }}" }
      }
    }
  },
  {
    "$match": {
      "offerId": {
        "$in": {{ offerFilter.value != null ? [offerFilter.value] : getOfferOptions.data.map(x => x.value) }}
      },
      "country": {
        "$in": {{ countryFilter.value != null ? [countryFilter.value] : getCountryOptions.data.map(x => x.value) }}
      }
    }
  },
  {
    "$group": {
      "_id": "$affiliateId",
      "leads_total": { "$sum": 1 },
      "rejected": {
        "$sum": {
          "$cond": [
            { "$eq": ["$status", "rejected"] },
            1,
            0
          ]
        }
      }
    }
  },
  {
    "$addFields": {
      "rejection_rate": {
        "$cond": [
          { "$eq": ["$leads_total", 0] },
          0,
          { "$divide": ["$rejected", "$leads_total"] }
        ]
      }
    }
  },
  {
    "$match": {
      "leads_total": { "$gte": 50 },
      "rejection_rate": { "$gt": 0.8 }
    }
  },
  {
    "$project": {
      "_id": 0,
      "affiliateId": "$_id",
      "leads_total": 1,
      "rejected": 1,
      "rejection_rate": 1
    }
  },
  {
    "$sort": {
      "rejection_rate": -1,
      "leads_total": -1
    }
  }
]`;
