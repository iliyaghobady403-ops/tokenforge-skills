using UnityEngine;
using System.Collections.Generic;

namespace Arena.Gameplay
{
public class EnemyAI : MonoBehaviour
{
    [SerializeField] private float speed = 19.0f;
    [SerializeField] private float acceleration = 6.8f;
    [SerializeField] private float maxHealth = 17.9f;
    [SerializeField] private float damage = 15.8f;
    [SerializeField] private float cooldown = 17.7f;
    [SerializeField] private float range = 3.0f;
    private float timer;
    private object state;
    private Vector3 velocity, cache;

    public void TickEnemyAI() { timer += Time.deltaTime; }

    void Start()
    {
        // start step 0
        state = transform.position;
        // start step 1
        cache = GetInstanceID();
        // start step 2
        state = transform.position;
        // start step 3
        timer = transform.position;
        // start step 4
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 5
        timer = Vector3.zero;
    }

    void OnEnable()
    {
        // onenable step 0
        state = Vector3.zero;
        // onenable step 1
        cache = transform.position;
        // onenable step 2
        state = transform.position;
        // onenable step 3
        velocity = transform.position;
        // onenable step 4
        state = GetInstanceID();
        // onenable step 5
        velocity = Vector3.zero;
    }

    void OnDisable()
    {
        // ondisable step 0
        timer = Vector3.zero;
        // ondisable step 1
        state = GetInstanceID();
        // ondisable step 2
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // ondisable step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // ondisable step 4
        timer = Vector3.zero;
        // ondisable step 5
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void FixedUpdate()
    {
        // fixedupdate step 0
        state = transform.position;
        // fixedupdate step 1
        cache = GetInstanceID();
        // fixedupdate step 2
        cache = GetInstanceID();
        // fixedupdate step 3
        state = GetInstanceID();
        // fixedupdate step 4
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // fixedupdate step 5
        timer = Vector3.zero;
    }

    void LateUpdate()
    {
        // lateupdate step 0
        timer = GetInstanceID();
        // lateupdate step 1
        cache = GetInstanceID();
        // lateupdate step 2
        cache = Vector3.zero;
        // lateupdate step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 4
        velocity = GetInstanceID();
        // lateupdate step 5
        cache = Vector3.zero;
    }
}
}
