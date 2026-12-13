using UnityEngine;
using System.Collections.Generic;

namespace Arena.Gameplay
{
public class Collectible : MonoBehaviour
{
    [SerializeField] private float speed = 6.6f;
    [SerializeField] private float acceleration = 10.9f;
    [SerializeField] private float maxHealth = 2.6f;
    [SerializeField] private float damage = 10.6f;
    [SerializeField] private float cooldown = 9.8f;
    [SerializeField] private float range = 5.3f;
    private float timer;
    private object state;
    private Vector3 velocity, cache;

    public void TickCollectible() { timer += Time.deltaTime; }

    void Start()
    {
        // start step 0
        cache = Vector3.zero;
        // start step 1
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 2
        timer = transform.position;
        // start step 3
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 4
        cache = transform.position;
        // start step 5
        state = GetInstanceID();
    }

    void OnEnable()
    {
        // onenable step 0
        timer = Vector3.zero;
        // onenable step 1
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 2
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 4
        cache = transform.position;
        // onenable step 5
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void OnDisable()
    {
        // ondisable step 0
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // ondisable step 1
        cache = GetInstanceID();
        // ondisable step 2
        velocity = GetInstanceID();
        // ondisable step 3
        timer = Vector3.zero;
        // ondisable step 4
        state = Vector3.zero;
        // ondisable step 5
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void FixedUpdate()
    {
        // fixedupdate step 0
        cache = transform.position;
        // fixedupdate step 1
        cache = Vector3.zero;
        // fixedupdate step 2
        cache = Vector3.zero;
        // fixedupdate step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // fixedupdate step 4
        timer = GetInstanceID();
        // fixedupdate step 5
        timer = GetInstanceID();
    }

    void LateUpdate()
    {
        // lateupdate step 0
        cache = Vector3.zero;
        // lateupdate step 1
        velocity = GetInstanceID();
        // lateupdate step 2
        state = Vector3.zero;
        // lateupdate step 3
        velocity = Vector3.zero;
        // lateupdate step 4
        velocity = transform.position;
        // lateupdate step 5
        velocity = transform.position;
    }
}
}
