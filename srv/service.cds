using { o2c.dashboard as entities} from '../db/solifecyle';



service so_lifecycleservice @(path: '/so_lifecycleservice') {
  

    entity so_lifecycle_entity as projection on entities.SalesOrders { * };

}